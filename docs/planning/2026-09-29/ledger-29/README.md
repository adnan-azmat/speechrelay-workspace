# #29: playground issuance under concurrency, on a real Postgres (session 22)

Two token requests at once for one non-exempt identity must never reserve past
the lifetime allowance or the daily grant limit. PGlite runs one connection at
a time, so this needs a real server. Runs control's real token route at
`ea53dd6` through the real `pg` driver against a local Postgres 18.4
(`embedded-postgres`, throwaway), with every migration in `drizzle/` and a file
key store. Built on the #217 harness (`../../2026-09-28/pg-217/`).

- `start-pg.mjs`: starts the server (TCP on 127.0.0.1 only).
- `ledger-evidence.test.ts`: the two scenarios. Copy it into
  `speechrelay-control/tests/` as an untracked file, run it, then delete it;
  the command is in its header.
- `evidence.jsonl`, `run-evidence.log`: the shipped code.
- `evidence-mutation-*.jsonl`, `run-mutation-*.log`: the two mutations below.

## How the race is forced

Each scenario first issues one grant (so the ledger row and the playground
project exist, as for any returning user). Then the first of two requests is
held inside its transaction right after `reconcileLedger` reads the
identity's grants, before its ledger upsert, and the second request is started.
Either the second blocks on a lock (seen in `pg_stat_activity`) or it runs to
the end while the first is held. Then the first is released.

The hold point matters. Held at its COMMIT, or after the daily count, the
first request has already run the ledger upsert (`on conflict do update`),
which itself locks the ledger row, and a test held there passed with both
locks removed. Only a hold between reading the grants and that upsert
exposes the race.

## Results

| code | lifetime (room for one more 300 s grant) | daily (one grant left today) |
| --- | --- | --- |
| shipped | second waits on `select "id" from "users" … for update`; 201 + 403 `playground_lifetime_exhausted`; 2 grants, 600 s reserved | same wait; 201 + 429 `playground_grant_limit`; 2 grants |
| user lock removed | second waits on the ledger `select … for update`; same outcome | same |
| user and ledger locks removed | **second finishes while the first is held; 201 + 201; 3 grants, 900 s reserved against a 600 s lifetime** | second finishes while the first is held; the first's daily count runs after the second commits (READ COMMITTED), so the first gets 429: not overdrawn here |

Either lock alone closes the race; with neither, the lifetime allowance is
overdrawn and the test fails (`secondFinishedWhileFirstHeld`). The source was
restored after each mutation (`git status` clean apart from the untracked
test, then that was removed).

## Limits

- Local Postgres 18.4, not Neon; row-lock semantics are the same.
- One identity maps to one user: `accounts` is keyed by
  `(provider, providerAccountId)`, so two users cannot share a ledger at the
  same time.
- Redemption (the worker side): a quota-bearing key has one live session per
  host (#246's per-key lock across both workers on a VM). Two sockets on
  different worker VMs each get a session; with one worker VM (the regional
  quota, 20 vCPUs) that cannot happen today. It is the residual.
