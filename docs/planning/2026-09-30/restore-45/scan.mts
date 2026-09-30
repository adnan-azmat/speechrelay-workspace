// #45 restore drill: compare the restored branch's keys with the live key
// store, under the 2026-09-28 grant: ONE bounded read-only listing of the key
// table through scanKeyInventory, no store write, and a database session that
// is read-only (default_transaction_read_only=on in DATABASE_URL).
//
// Copied into speechrelay-control as an untracked file and run there with
//   pnpm exec tsx restore-45.tmp.mts <env-file>
// where <env-file> (mode 600, deleted afterwards) holds the branch's
// DATABASE_URL and production's KEYSTORE_* from `vercel env pull`.
// checkDatabaseKeys makes the one complete listing; its pages are recorded and
// replayed to attributeInventory, so both directions come from that listing.
// Prints aggregates and the key ids of findings only (not credentials).
import { readFileSync } from "node:fs";
import { TableClient } from "@azure/data-tables";
import {
  scanKeyInventory,
  type InventoryTableClient,
} from "@/lib/keystore/inventory";
import { attributeInventory } from "@/lib/keystore/attribution";
import { checkDatabaseKeys } from "@/lib/keystore/reconcile";

for (const line of readFileSync(process.argv[2]!, "utf8").split("\n")) {
  const match = line.match(/^(DATABASE_URL|KEYSTORE_[A-Z_]+)="?(.*?)"?$/);
  if (match) process.env[match[1]!] = match[2]!;
}
const live = TableClient.fromConnectionString(
  process.env.KEYSTORE_TABLE_ENDPOINT!,
  process.env.KEYSTORE_TABLE_NAME ?? "apikeys",
) as unknown as InventoryTableClient;
const log = (step: string, value: unknown) =>
  console.log(new Date().toISOString(), step, JSON.stringify(value));

type Pages = ReturnType<
  ReturnType<InventoryTableClient["listEntities"]>["byPage"]
>;
const recorded: unknown[] = [];
let listings = 0;
const recording: InventoryTableClient = {
  listEntities(options) {
    listings += 1;
    const inner = live.listEntities(options);
    return {
      byPage(settings) {
        const it = inner.byPage(settings);
        return {
          async next() {
            const step = await it.next();
            if (!step.done) recorded.push(step.value);
            return step;
          },
        } as Pages;
      },
    };
  },
};
// scanKeyInventory calls listEntities once per page, so the replay cursor is
// shared across calls; a per-call cursor served page 1 again every time.
let cursor = 0;
const replay: InventoryTableClient = {
  listEntities() {
    return {
      byPage() {
        return {
          async next() {
            return cursor < recorded.length
              ? { done: false, value: recorded[cursor++] }
              : { done: true, value: undefined };
          },
        } as Pages;
      },
    };
  },
};

const started = Date.now();
const check = await checkDatabaseKeys(recording, {
  bounds: { pageSize: 100, maxEntries: 1000, deadlineMs: 60_000 },
});
log("check_database_keys", {
  listings,
  pages: recorded.length,
  ms: Date.now() - started,
  coverage: check.coverage,
  inFlight: check.inFlight,
  missing:
    check.missing === "unknown"
      ? "unknown"
      : check.missing.map((m) => [m.keyId, m.surface, m.store]),
  drift:
    check.drift === "unknown"
      ? "unknown"
      : check.drift.map((d) => [d.keyId, d.surface, d.expired]),
  ...(check.coverage === "partial" ? { stopped: check.stopped } : {}),
});

const scan = await scanKeyInventory(replay, {
  bounds: { pageSize: 100, maxEntries: 1000, deadlineMs: 60_000 },
});
const attributed = await attributeInventory({
  entries: scan.entries,
  coverage: scan.coverage,
});
const e = scan.entries;
log("inventory.summary", {
  listings,
  coverage: scan.coverage,
  records: e.length,
  credential: e.filter((x) => x.shape === "credential").length,
  revoked: e.filter((x) => x.revoked).length,
  playground: e.filter((x) => x.playground).length,
  live: e.filter((x) => x.shape === "credential" && !x.revoked && !x.expired)
    .length,
  attribution: attributed.counts,
});
log("finding.not_in_restore", {
  keys: attributed.entries
    .filter((x) => !x.attribution.startsWith("known_"))
    .map((x) => [x.keyId, x.attribution, x.revoked, x.expired]),
});
process.exit(0);
