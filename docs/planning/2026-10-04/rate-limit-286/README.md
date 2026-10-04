# #286: rate-limit decisions under concurrency, on a real Postgres (session 31)

Concurrent calls for one bucket and address must admit only the slots left,
and other addresses and buckets must not wait on them. PGlite runs one
connection at a time, so this needs a real server. Runs control's real
`takeRateLimit` through the real `pg` driver against a local Postgres 18.4
(`embedded-postgres`, throwaway) with every migration in `drizzle/`. Built on
the #29 harness (`../../2026-09-29/ledger-29/`).

- `start-pg.mjs`: starts the server (TCP on 127.0.0.1 only).
- `rate-limit-evidence.test.ts`: the four scenarios. Copy it into
  `speechrelay-control/tests/` as an untracked file, run it, then delete it;
  the command is in its header.
- `evidence-before.jsonl`, `run-before.log`: control `b788df5` (no lock).
- `evidence.jsonl`, `run-evidence.log`: with the advisory lock.

## How the race is forced

A `pg.Client.prototype.query` wrapper holds a request right after its count
read returns, before its insert. *Final slot*: four hits exist for the
waitlist's limit of five; the first request is held and a second for the same
address is started, given 1.5 s, and `pg_stat_activity` is read. *Zero hits*:
twelve calls at once, every count read held 300 ms, on an empty table, so no
row exists that a row lock could take.

## Results

| scenario | before (`b788df5`) | with the lock |
| --- | --- | --- |
| final slot, limit 5 | both allowed, 6 hits stored; second finished while the first was held | one allowed, 5 stored; second waited on `Lock/advisory` (`select pg_advisory_xact_lock(hashtextextended($1, 0))`) |
| zero hits, 12 calls, limit 5 | 12 allowed, 12 stored | 5 allowed, 5 stored |
| other address, same bucket | both allowed, no wait | same: both allowed, finished while the first was held |
| same address, other bucket | both allowed, no wait | same |

## Limits

- Local Postgres 18.4, not Neon; advisory-lock semantics are the same. The
  lock is transaction-scoped, so it is also safe behind a transaction pooler.
- A hash collision on the 64-bit lock key would make two callers share a
  queue; it cannot admit extra requests.
