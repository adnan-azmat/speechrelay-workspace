// #217: revoke the nine stale `active` projections that have no store row
// (owner authorization, DECISIONS 9ebdea7). Through the fence only:
// requestRevocation then completeRevocations for exactly these key ids, which
// Merges `revoked_at` into the store (a revocation-only row) and records the
// projection `revoked` and `api_keys.revoked_at`. Copied into
// speechrelay-control as an untracked file and run there with
//   pnpm exec tsx revoke-217.tmp.mts <env-file>
// where <env-file> is `vercel env pull --environment production` output in a
// mode-600 scratch file, deleted afterwards. Prints key ids and states only.
import { readFileSync } from "node:fs";

for (const line of readFileSync(process.argv[2]!, "utf8").split("\n")) {
  const match = line.match(/^(DATABASE_URL|KEYSTORE_[A-Z_]+)="?(.*?)"?$/);
  if (match) process.env[match[1]!] = match[2]!;
}
const { and, eq, inArray } = await import("drizzle-orm");
const { getDb } = await import("@/db/client");
const { keyProjections } = await import("@/db/schema");
const { requestRevocation, completeRevocations } = await import(
  "@/lib/key-projections"
);

// From the session 17 scan (docs/planning/2026-09-26/cutover-217/missing-9.log).
const NINE = [
  "us2yhzyngmk3fjub",
  "pkabyczgdmkgrv3h",
  "3njltzzi2dwcj4wz",
  "hsmevapsknuzeies",
  "7bk4oaohdyxuroxr",
  "px3grmohiwn4llmm",
  "rkf4nga6tpmpp226",
  "h7v5wdyg5s7joolb",
  "hnqobidvtlraabwg",
];
const log = (step: string, value: unknown) =>
  console.log(new Date().toISOString(), step, JSON.stringify(value));
const states = async () =>
  (
    await getDb()
      .select({ keyId: keyProjections.keyId, state: keyProjections.state })
      .from(keyProjections)
      .where(inArray(keyProjections.keyId, NINE))
  ).map((row) => [row.keyId, row.state]);

log("before", await states());
const now = new Date();
const requested = await requestRevocation(
  getDb(),
  and(inArray(keyProjections.keyId, NINE), eq(keyProjections.state, "active")),
  now,
);
log("requested", { count: requested.length, keys: requested.sort() });
const result = await completeRevocations(requested, now);
log("completed", result);
log("after", await states());
process.exit(0);
