# #217 on a real Postgres (session 21, 2026-09-28)

Two acceptance items PGlite cannot prove: a COMMIT the driver reports as
failed, and two independent sessions serialising on the user lock. This runs
control's real token route, `requestAccountDeletion` and
`repairKeyProjections`, at control `ea53dd6`, through the real `pg` driver
against a real Postgres 18.4 (`embedded-postgres`, local, throwaway). It uses
every migration in `drizzle/` and a file key store.

- `start-pg.mjs`: starts the server (TCP on 127.0.0.1 only).
- `pg-evidence.test.ts`: the four scenarios. Copy it into
  `speechrelay-control/tests/` as an untracked file, run it, then delete it.
  Control's fast tier forbids real servers, so it is not part of that suite.
  The command is in the file's header.
- `evidence.jsonl`: what each scenario observed (states, statuses, the
  waiting backend from `pg_stat_activity`). No token, salt or digest is in it.

## Results (all four passed)

| scenario | how | observed |
| --- | --- | --- |
| The server refuses the first COMMIT | A deferred constraint trigger raises at COMMIT, so Postgres itself rejects the COMMIT and rolls back | 500; no `api_keys`, grant or projection row; store empty; no `srk_` in the body or logs |
| The first COMMIT's acknowledgement is lost | Driver proxy on `pg.Client.query("commit")`: the real COMMIT is sent and succeeds, then the call throws | 500; `createOnce` never called; projection `prepared`, grant `pending` (charged). The repair 16 min later: abandoned 1, revoked 1, failed 0; the store holds a revocation-only row; no `srk_` anywhere |
| Deletion holds the user lock | The deletion's transaction is held open just before its COMMIT, and the route reaches `activateKey` | One backend waits with `wait_event_type=Lock` on `select "id" from "users" … for update`. After the release: 500, key revoked in the store and projection, grant not `active` |
| Activation holds the user lock | The activation's transaction is held just before its COMMIT, then the deletion starts | The deletion's `for update` waits on the lock. After the release: the route returns 201 with the token, and the deletion then revokes the key (store `revoked`, projection `revoked`, `api_keys.revoked_at` set) |

`requestAccountDeletion` returns `pending` in both lock scenarios because the
evidence passes no blob client. Content deletion is left for the sweep, as in
production when a blob call fails.

## What the mutation showed

Changing `activateKey` so it ignores the deletion marker and the
`state = 'prepared'` guard did not change the outcome of "deletion holds the
user lock". The UPDATE to `active` failed on the `key_projections_revoke_stamp`
check constraint (the route logged `stage: grant_activation`,
`class: database_constraint`), and the key stayed revoked. So the fence has
three independent guards: the marker check, the state guard, and the schema's
constraint that a key with a revocation stamp cannot be `active`. The scenario
proves the lock ordering and the outcome under real concurrency. It does not
isolate which guard wins.

## Limits

- Local Postgres 18.4. Production is Neon; row-lock and COMMIT semantics are
  the same, but Neon was not exercised.
- The lost acknowledgement is simulated at the driver, after a real COMMIT.
  A dropped TCP connection was not produced.
- Response loss is still indistinguishable from success on the server
  (session 20's comment on #217). Idempotency keys wait for API issuance
  (control `docs/TRAPS.md`).
