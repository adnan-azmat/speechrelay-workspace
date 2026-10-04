# Control backend and security audit — 2026-10-04

Audited `speechrelay-control` at `9651bf7c7128d426165c7fe7d9a6b091d67cf716`, on clean `main`. This lane changed no product code, contacted no production service, read no secret file, and wrote no issue. The queue snapshot in `/tmp/speechrelay-deep-audit-open.json` contains no matching issue for the findings below. Existing #262, #264, #263 and #248 remain outside this proposal. Paid billing and public API activation remain disabled; none of these fixes requires activating them.

Read the repository AGENTS.md, TRAPS.md and security-reviewer definition, workspace STANDING.md and LESSONS.md, and relevant DECISIONS.md entries. The 2026-09-07 decision explicitly requires account deletion to retain lifetime consumption so deleting and recreating an account cannot reset free usage. Recent history inspected included `108c99f`, `ea53dd6`, `ba783d1`, `37d8d4e` and `7f7ad57`. The old recreation fixture does not simulate actual account deletion.

## Proposed queue

| Priority | Proposed title | Owned implementation and tests | Dependencies |
| --- | --- | --- | --- |
| P1 | Preserve the playground lifetime allowance through real account deletion and recreation | `src/lib/playground-ledger.ts`, `src/lib/account-deletion.ts`, ledger/deletion tests | None; coordinate these two modules in one task |
| P2 | Reuse one database pool per control server process | `src/db/client.ts`, focused client lifecycle test | None |
| P2 | Serialize database rate-limit decisions for the same bucket and address | `src/lib/rate-limit.ts`, rate-limit tests | None; preserve current retention and hashing rules |
| P2 | Bound the account deletion request's blob retry work | `src/lib/account-deletion.ts`, `src/lib/content-deletion.ts`, deletion tests | None; can follow allowance deletion fix to avoid simultaneous edits |
| P3 | Reject null JSON bodies in public waitlist and playground attempt handlers | Both route handlers and their tests | None |

## 1. Lifetime consumption disappears from the gate after actual deletion

**Source:** `src/lib/account-deletion.ts:291–302` deletes playground grant and API-key rows during finalization. `src/lib/playground-ledger.ts:103–116` totals only remaining grants; `:133–142` locks but discards the retained ledger row; `:143–174` derives and returns zero when grants are gone. The `greatest` update at line 170 preserves the counter in storage but never includes it in the returned total used to admit a new grant. The account read route uses the same incomplete total.

**Trigger and impact:** A non-exempt user consumes their free allowance, completes account deletion, signs in again with the same OAuth provider account, and obtains another full allowance. This defeats the existing lifetime anti-abuse rule for the active free playground. The delete path also never reconciles final observed key usage into the retained ledger before removing grants, so merely reading the retained counter would miss usage not previously reconciled.

**Measured evidence:** With real migrated PGlite and the actual `ledgerTotals` and `reconcileLedger` functions, seed a retained ledger at 3600 seconds with no grants, the state account finalization produces. Both returned `{ settled: 0, reserved: 0, charged: 0 }`; the ledger still stored 3600. This is local state/function proof, not a production deletion claim. `tests/playground-ledger.test.ts:287–334` deletes only `users`, explicitly leaving grants in place, so it does not exercise finalization.

**Acceptance:** Finish consumption reconciliation before discarding grant ownership, fail safely when final consumption cannot be read, and define one durable arithmetic rule shared by the display and issuance gate. Actual account deletion followed by re-provisioning the same OAuth identity must retain consumption; repeated deletion/recreation must not reset it. Test partial consumption, exhausted allowance, consumption first observed during deletion, surviving new grants after recreation, and no double counting between archived consumption and surviving grants. Preserve free zero-audio release, fractional allowance, unlimited exemptions, monotonic cumulative records and late usage behavior. Do not solve this by retaining personal content or issuing new credentials during deletion.

**Checks:** `pnpm exec vitest run tests/playground-ledger.test.ts tests/account-deletion.test.ts tests/key-fence.test.ts`; `pnpm typecheck`; repository normal checks before landing. No new schema is necessarily required; establish arithmetic first.

## 2. Every getDb call creates a separate pg pool

**Source:** `src/db/client.ts:11–15` executes `drizzle(new Pool(...))` on every production call. There is no cached production instance and no caller ends these pools. Auth lookup, dashboard data, ownership checks, settings and deletion repeatedly call this helper within one request. This has existed since `1478cee`; it is not an introduced dependency upgrade defect.

**Trigger and impact:** A burst of dashboard or API requests creates many independent pools and connections instead of a bounded shared pool. Pool limits apply separately to each instance, so they cannot cap process-wide database concurrency. Connections remain managed by their individual pools until idle disposal or process shutdown, increasing connection churn and risk of database connection exhaustion. Actual Neon saturation, connection count and latency were not measured.

**Measured evidence:** Ten actual `getDb()` calls with the documented placeholder URL created ten distinct `db.$client` objects. Pool construction makes no network request. All ten empty pools were ended in the probe.

**Acceptance:** Reuse one production Drizzle client/pool per process, preserve `setDbForTests` override behavior, and ensure missing configuration still fails without reading or logging a URL. Repeated calls and independently imported consumers share a pool; clearing a test override returns to the existing production client. Avoid opening connections during builds. If addressing development reloads, ensure reloads do not accumulate pools. Do not add a global lock around every query or change transaction boundaries.

**Checks:** Focused client lifecycle regression with a placeholder, `pnpm test`, `pnpm typecheck`, `DATABASE_URL=postgresql://replace-me pnpm build`. No production load test is needed to prove reuse.

## 3. Rate-limit transactions do not serialize the deciding read and insert

**Source:** `src/lib/rate-limit.ts:55–102` deletes expired rows, counts recent rows, then inserts one new hit. No stable per-bucket/address row or advisory lock serializes the read with the insertion; no serializable transaction/retry is requested. The old-row deletion locks nothing relevant when there are no expired hits. `src/db/client.ts` supplies ordinary node-postgres transactions.

**Trigger and impact:** Two requests from the same address arrive when one slot remains. Both read the count before either commits its new hit, both are allowed, and the stored count exceeds the configured limit. The same defect affects waitlist (5/hour), playground attempts (30/hour), and test-login (10/hour). It weakens the active unauthenticated write bound. This is distinct from #264's worker per-key host cap.

**Evidence versus inference:** The code permits the read-committed interleaving. A deterministic local PGlite query adapter held both deciding reads before either insertion; actual `takeRateLimit` calls both returned allowed and produced six hits for limit five. The adapter deliberately does not use PGlite's serial transaction queue; it models the independent production transaction schedule and is not real multi-connection Postgres evidence. Existing rate-limit tests are sequential. A real embedded-Postgres two-client test is the strongest completion evidence; the workspace already has an embedded-Postgres harness used for #217/#29.

**Acceptance:** At the exact boundary, N concurrent calls for the same bucket/hash admit only the available slots; different addresses and buckets remain independent. Preserve database-backed sharing across instances, current fail-closed missing address behavior, salted hashes, hourly cleanup, and Retry-After. Ensure lock acquisition cannot create a global bottleneck and failure/retry cannot duplicate a hit. Verify the zero-existing-hits case as well as the final-slot case. Do not substitute a process-local Map.

**Checks:** `pnpm exec vitest run tests/rate-limit.test.ts tests/waitlist.test.ts tests/playground-attempts.test.ts tests/test-login.test.ts`; add deterministic two-client evidence using the existing local Postgres harness before claiming concurrent production semantics.

## 4. Account deletion bypasses the bounded blob deletion helper

**Source:** `src/lib/account-deletion.ts:107–110` calls `retryContentDeletionsForOwners`. `src/lib/content-deletion.ts:343–363` caps intents at 20 but sends them to `attemptIntents`; `:378–389` obtains all names and deletes all of them; `:418–431` lists all three owner prefixes with the unbounded `listBlobNames` method. Unlike `retryDeletionsBounded`, this path has no page, delete, deadline or abort budget. The server account-deletion request reaches it today.

**Trigger and impact:** An account with many recorded sessions requests deletion. The HTTP request enumerates and deletes every blob under each selected owner rather than returning promptly with the durable pending status. Large or slow storage responses can consume memory and exceed the request lifetime; an interrupted request repeats whole-prefix enumeration. Unlimited test accounts can accumulate such histories, and the allowance-reset defect also undermines an assumed free-account volume bound. The durable marker prevents data resurrection, so this is request reliability and resource control, not a claim of lost deletion intent.

**Measured evidence:** One migrated PGlite owner intent and an in-memory transport returning 1001 names for the 30-day tier caused the actual helper to make three whole-prefix list calls and 1001 delete calls in one invocation. No cloud request ran. It was not a timing benchmark.

**Acceptance:** Use the existing bounded paged deletion mechanism for the account request, preserving immediate hiding, revoke-first projection fencing, manifest-first deletes, explicit ownership, durable retries and the late-upload settling rule. One request must respect explicit page/delete/time budgets even for a huge owner; abort leaves resumable pending work. A subsequent request/sweep reaches remaining blobs. An intent completes only after all tiers are confirmed empty at or after settle_after. Exercise cancellation, storage failure, many owners, and partial deletion without starving later owners. Remove the unbounded helper if no authorized caller remains.

**Checks:** `pnpm exec vitest run tests/account-deletion.test.ts tests/content-deletion.test.ts tests/retention-sweep.test.ts`; `pnpm typecheck`; mutation-test the budget by restoring the old helper.

## 5. Valid JSON null escapes public request validation

**Source:** `src/app/api/waitlist/route.ts:53–66` casts arbitrary JSON to an object and reads `body.email`; `src/app/api/playground/attempts/route.ts:77–83` reads `body.reason` the same way. JSON parsing succeeds for `null`, and neither route checks the parsed shape before property access.

**Trigger and impact:** An otherwise permitted POST with body `null` throws instead of returning the route's defined 400 error. It turns malformed client input into a server error and noisy failure logs. This is an active public input defect, not a billing or future API condition.

**Measured evidence:** Invoking the actual waitlist handler with a migrated PGlite fixture, forwarded fixture address and body `null` threw `TypeError: Cannot read properties of null (reading 'email')`. The attempt route has the identical dereference; its outcome is source inference until its fixture is run with playground origin configured.

**Acceptance:** Treat parsed JSON as unknown and validate a non-null object before reading fields. Null, arrays, primitive values and malformed JSON return stable 400 responses; valid existing requests keep their response/CORS/rate-limit behavior. Keep foreign-origin rejection before database work. Add only concise real malformed-input cases to existing route tests.

**Checks:** `pnpm exec vitest run tests/waitlist.test.ts tests/playground-attempts.test.ts`; `pnpm typecheck`.

## Reproduction harness used

Each probe ran from `speechrelay-control` with this in-memory TypeScript loader; it created no source/test file and never loaded an env file. Paste the harness and one probe body into `node <<'NODE' ... NODE`.

```js
const fs = require('fs'), path = require('path');
const Module = require('module'), ts = require('typescript');
const original = Module._resolveFilename;
Module._resolveFilename = function (id, parent, ...rest) {
  return original.call(this,
    id.startsWith('@/') ? path.join(process.cwd(), 'src', id.slice(2)) : id,
    parent, ...rest);
};
require.extensions['.ts'] = (mod, file) => mod._compile(
  ts.transpileModule(fs.readFileSync(file, 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022, esModuleInterop: true }
  }).outputText, file);
process.env.DATABASE_URL = 'postgresql://replace-me';
```

Allowance probe:

```js
process.env.KEYSTORE_BACKEND = 'file';
process.env.KEYSTORE_FILE_PATH = '/tmp/control-audit-guaranteed-missing-9d81a4.json';
if (fs.existsSync(process.env.KEYSTORE_FILE_PATH)) throw Error('fixture path exists');
(async () => {
  const { freshDb } = require('./tests/helpers/db.ts');
  const { playgroundLedger } = require('./src/db/schema.ts');
  const { ledgerTotals, reconcileLedger } = require('./src/lib/playground-ledger.ts');
  const { db, client } = await freshDb();
  const account = { provider: 'google', providerAccountId: 'audit-fixture' };
  await db.insert(playgroundLedger).values({ ...account, consumedAudioSeconds: 3600 });
  console.log(await ledgerTotals(db, account, new Date()));
  console.log(await reconcileLedger(db, account, new Date()));
  await client.close();
})().catch(e => { console.error(e.name); process.exitCode = 1; });
```

Pool probe (no network):

```js
const { getDb } = require('./src/db/client.ts');
const dbs = Array.from({ length: 10 }, () => getDb());
console.log(new Set(dbs.map(db => db.$client)).size);
Promise.all(dbs.map(db => db.$client.end()));
```

Unbounded deletion probe:

```js
(async () => {
  const { freshDb } = require('./tests/helpers/db.ts');
  const { contentDeletions } = require('./src/db/schema.ts');
  const { retryContentDeletionsForOwners } = require('./src/lib/content-deletion.ts');
  const { db, client } = await freshDb(), now = new Date();
  await db.insert(contentDeletions).values({ owner: 'audit-owner', sessionId: '',
    requestedAt: now, settleAfter: new Date(now.getTime() + 86400000) });
  let lists = 0, deletes = 0;
  const transport = {
    listBlobNames: async prefix => {
      lists++;
      return prefix.includes('/30d/')
        ? Array.from({ length: 1001 }, (_, i) => prefix + i + '/audio.wav') : [];
    }, deleteBlob: async () => { deletes++; }
  };
  console.log(await retryContentDeletionsForOwners(['audit-owner'], transport, now));
  console.log({ lists, deletes });
  await client.close();
})().catch(e => { console.error(e.name); process.exitCode = 1; });
```

Null request probe:

```js
(async () => {
  const { freshDb } = require('./tests/helpers/db.ts');
  const { client } = await freshDb();
  const { POST } = require('./src/app/api/waitlist/route.ts');
  try {
    console.log((await POST(new Request('https://control.example/api/waitlist', {
      method: 'POST', headers: { 'x-forwarded-for': '203.0.113.10',
        'content-type': 'application/json' }, body: 'null'
    }))).status);
  } catch (e) { console.log(e.name, e.message); }
  await client.close();
})().catch(e => { console.error(e.name); process.exitCode = 1; });
```

Controlled concurrent rate-limit schedule probe:

```js
(async () => {
  const { freshDb } = require('./tests/helpers/db.ts');
  const { setDbForTests } = require('./src/db/client.ts');
  const { rateLimitHits } = require('./src/db/schema.ts');
  const { takeRateLimit } = require('./src/lib/rate-limit.ts');
  const { db, client } = await freshDb();
  for (let i = 0; i < 4; i++) await takeRateLimit('waitlist', '203.0.113.10');
  let arrivals = 0, release;
  const gate = new Promise(r => { release = r; });
  const tx = new Proxy(db, { get(target, key) {
    // There are no expired rows in this fixture. Both independent production
    // transactions may finish the deletion without locking a current hit.
    if (key === 'delete') return () => ({ where: async () => {} });
    if (key === 'select') return (...args) => ({ from: table => ({
      where: async predicate => {
        const rows = await target.select(...args).from(table).where(predicate);
        arrivals++;
        if (arrivals === 2) release();
        await gate;
        return rows;
      }
    }) });
    const value = target[key];
    return typeof value === 'function' ? value.bind(target) : value;
  } });
  setDbForTests(new Proxy(db, { get(target, key) {
    // PGlite serializes actual transactions. This adapter deliberately models
    // two independent transactions completing their count before insertion.
    if (key === 'transaction') return callback => callback(tx);
    const value = target[key];
    return typeof value === 'function' ? value.bind(target) : value;
  } }));
  console.log(await Promise.all([
    takeRateLimit('waitlist', '203.0.113.10'),
    takeRateLimit('waitlist', '203.0.113.10')
  ]));
  console.log('Hits:', (await db.select().from(rateLimitHits)).length);
  await client.close();
})().catch(e => { console.error(e.name); process.exitCode = 1; });
```

To rerun a probe without creating a script, extract the first JavaScript block
and the desired probe block from this report and pipe them to Node. Block
numbers are 0 loader, 1 allowance, 2 pool, 3 deletion, 4 null, 5 concurrency.
From `speechrelay-control`:

```bash
python -c 'import re; from pathlib import Path; t=Path("../docs/planning/2026-10-04/production-audit/CONTROL.md").read_text(); b=re.findall(r"```js\n(.*?)```",t,re.S); print(b[0]+b[1])' | node
```

Change `b[1]` to the desired block. Direct probes printed only synthetic fixture
values. All execute against in-memory PGlite or unconnected placeholder pools.

## Scope and verification limits

`node scripts/session-doctor.mjs` passed read-only: main, clean checkout, matching receipt at the audited SHA. This lane started a test command with a misplaced delimiter, then stopped it after noticing the orchestrator already had the full suite running; no fresh suite pass is claimed here. All four direct probes above exited zero after printing the expected defect; the initial allowance attempt using `/dev/null` failed safely with KeyStoreError and was corrected to a guaranteed nonexistent read-only fixture path. The orchestrator owns the fresh suite receipt.

Source review also covered Auth.js database sessions, session lookup, origin guards, membership-scoped session queries, manifest ownership validation, history leases and cursor progression, retention predicates, projection activation/revocation, quota reservation, fixed-class error helpers and logging. No additional active cross-tenant read or CSRF bypass was established. The shared-project key role helper currently checks membership rather than an admin role; API issuance is disabled and organization member management is not an active feature, so a future role-policy review belongs to commercial activation and is not proposed as a new owner-blocked queue item. The global key-store scan in allowance reconciliation is an explicitly accepted playground-scale tradeoff; it is not repackaged here as a new launch gate. This audit does not claim live integration, production saturation, billing readiness or authorization to launch.
