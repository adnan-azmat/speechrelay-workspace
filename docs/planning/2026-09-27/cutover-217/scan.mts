// #217 cutover step 5 / #218 live check: the SECOND bounded read-only scan of the
// production key table (owner authorization, DECISIONS 9ebdea7), run after the
// nine revocations (revoke9.log) at control 05c3f1e, which resumes on Azure's
// opaque continuation markers (3a628b9). Same script as 2026-09-26.
//
// Copied into speechrelay-control as an untracked file and run there with
//   pnpm exec tsx scan-217.tmp.mts <env-file>
// where <env-file> is `vercel env pull --environment production` output in a
// mode-600 scratch file, deleted afterwards. Reads the database and the table;
// writes nothing. Prints aggregates, and the key ids of findings only (a key
// id is not a credential).
import { readFileSync } from "node:fs";
import { TableClient } from "@azure/data-tables";
import { scanKeyInventory, type InventoryEntry } from "@/lib/keystore/inventory";
import { attributeInventory } from "@/lib/keystore/attribution";
import { checkDatabaseKeys } from "@/lib/keystore/reconcile";

for (const line of readFileSync(process.argv[2]!, "utf8").split("\n")) {
  const match = line.match(/^(DATABASE_URL|KEYSTORE_[A-Z_]+)="?(.*?)"?$/);
  if (match) process.env[match[1]!] = match[2]!;
}
const client = TableClient.fromConnectionString(
  process.env.KEYSTORE_TABLE_ENDPOINT!,
  process.env.KEYSTORE_TABLE_NAME ?? "apikeys",
);
const log = (step: string, value: unknown) =>
  console.log(new Date().toISOString(), step, JSON.stringify(value));

// 1. Inventory, bounded below the row count so it resumes across calls.
const bounds = { pageSize: 25, maxEntries: 40, deadlineMs: 30_000 };
const byKey = new Map<string, InventoryEntry>();
const unkeyed: InventoryEntry[] = [];
let continuation: string | null = null;
let coverage: "complete" | "partial" = "partial";
for (let call = 1; call <= 10; call += 1) {
  const scan = await scanKeyInventory(client, { continuation, bounds });
  log("inventory.call", {
    call,
    resumed: continuation !== null,
    entries: scan.entries.length,
    pages: scan.pages,
    bytes: scan.bytes,
    stopped: scan.stopped,
    coverage: scan.coverage,
    error: scan.error,
  });
  for (const entry of scan.entries)
    if (entry.keyId) byKey.set(entry.keyId, entry);
    else unkeyed.push(entry);
  if (scan.coverage === "complete") {
    coverage = "complete";
    break;
  }
  if (scan.stopped !== "entries" || scan.continuation === null) break;
  continuation = scan.continuation;
}
const entries = [...byKey.values(), ...unkeyed];
const attributed = await attributeInventory({ entries, coverage });
const count = (test: (entry: InventoryEntry) => boolean) =>
  entries.filter(test).length;
log("inventory.summary", {
  coverage,
  records: entries.length,
  credential: count((e) => e.shape === "credential"),
  partial_tombstone: count((e) => e.shape === "partial_tombstone"),
  malformed: count((e) => e.shape === "malformed"),
  revoked: count((e) => e.revoked),
  expired: count((e) => e.shape === "credential" && e.expired),
  playground: count((e) => e.playground),
  live: count((e) => e.shape === "credential" && !e.revoked && !e.expired),
  attribution: attributed.counts,
});
const orphans = attributed.entries.filter(
  (e) =>
    e.shape === "credential" &&
    !e.revoked &&
    !e.expired &&
    (e.attribution === "project_orphan" || e.attribution === "unmanaged"),
);
log("finding.live_orphans", {
  count: orphans.length,
  keys: orphans.map((e) => [e.keyId, e.attribution]),
});

// 2. The reverse check, one complete scan from the first row.
const check = await checkDatabaseKeys(client);
log("check_database_keys", {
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
process.exit(0);
