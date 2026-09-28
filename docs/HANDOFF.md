# Handoff

Last updated: **2026-09-29** (UTC; twenty-first session: #82 fixed and live on
image `cuq`, #217 closed on real-Postgres evidence, #261's 3600 s soak run and
left open for its stalls).

## Maintenance contract

Every session must leave this file true. Rewrite from measurements at the named
SHAs. Keep next tasks, baseline, pending questions and live holds here; decisions
belong in `dicon_serve/docs/DECISIONS.md`, standing rules in `docs/STANDING.md`,
lessons in `docs/LESSONS.md`, and live task status in GitHub.

## Baseline and current working trees

Latest comments: session 21 on #82 and #217 (both closed), #261
(`status:ready`), #87, #29 and #99 (all now `status:ready`), and #262 (new,
blocked until API issuance opens).

- **#82 closed: a full worker's upgrade is retried on the other worker.**
  Image `cuq` (core `2872cfc`, CI run 36433954230), deployment `sr82-cuq`,
  now the template default (core `152a150`). nginx shares its `least_conn`
  counters in a zone. A full worker refuses the ingress's marked `/v1/stream`
  upgrade with 503, and the unmarked last try keeps the `overload` frame.
  Live: 20/20 burst connects admitted, 10 per worker; with both workers full
  a client still gets `overload` + 1013 and `/ready` stays 200
  (AZURE_VALIDATION §38; workspace `docs/planning/2026-09-28/burst-82/`).
- **#261 open.** Two concurrent 3600 s HEAT4 sessions on 2×8: no drift, words
  intact (the #245 rule passes), `memory.peak` 1.90/2.00 GB. But session 0 had
  four lag stalls of 17–29 s (p99 24 s) and settled near 1.6 s against 1.0 s
  for session 1, and the first/final-minute gate fails for both. The cause is
  not established (`soak-261/`). The client ran on the login node.
- **#217 closed.** On a local Postgres 18.4 through the real `pg` driver:
  - a COMMIT the server refuses, or whose acknowledgement is lost, never
    publishes a key;
  - deletion and activation wait on the user lock in both orders (seen in
    `pg_stat_activity`), and deletion wins.
  The harness is reusable (`docs/planning/2026-09-28/pg-217/`). Idempotency
  moved to #262.
- Window 14:25:11Z–16:37:53Z (2 h 12.7 min, about $1.50; it included an owner
  demo), closed, probe closed: pass. Capacity 0/0.

| Repository | HEAD | Work |
| --- | --- | --- |
| workspace | session record commit | handoff, records, `burst-82/`, `soak-261/`, `pg-217/` |
| dicon_serve | `152a150` | #82 `2872cfc`; `cuq` pin, AZURE_VALIDATION §38, traps |
| speechrelay-www | `bf8541a` | unchanged |
| speechrelay-docs | `e581f2a` | unchanged |
| speechrelay-play | `6ed35e8` | unchanged |
| speechrelay-control | `ea53dd6` | unchanged (#217 evidence ran against it) |
| speechrelay-status | `904dfff` | unchanged |

Local checks at these HEADs: core 856 passed / 16 skipped, ruff, deploy assets 63 PASS.
CI results at close are in the doctor probe.

## Next session

Size: big, four tasks. No owner input needed to start them. #87 and #261 share
one fleet window (about $1).

1. **#261: rerun the 3600 s pair and find session 0's stalls.**
   - Run the client from a Slurm compute node, not the login node.
   - Record which worker each session lands on.
   - Sample both workers' metrics every 30 s (queue delay, batch seconds,
     active sessions) and `docker stats`.
   - Line each stall up with the host's 5-minute ship timers, to tell a
     worker stall from a tunnel or client one.
   Fix or explain the stalls, then close or narrow.
2. **#87: live negative checks on `cuq`** in the same window: a TS create,
   `store_content` without the scope, and a speaker count over the grant, each
   seen as its error frame and close code. Then the cross-account attach and
   resume check (`live.mjs cross`/`pair`). Check the acceptance and close, or
   name the residual.
3. **#29: reservation locking on a real Postgres** with the `pg-217` harness.
   Two concurrent token requests for one non-exempt identity must serialise on
   the ledger lock and never overdraw the lifetime or daily limit. Record
   cross-VM redemption as the residual. Close or narrow.
4. **#99: acceptance audit.** Check each item and #102–#109 against the
   recorded evidence, then close or write the residual.

**Safe alternate:** if no window can be opened, do #29 and #99 and leave #261
and #87 for the next window.

## Pending owner questions

- None open. **Reminder every session (owner, 2026-09-25): #93 is parked**
  until the owner decides how to serve live traffic.
- Payments (merchant of record, #71) stay decided-later.
- After these four tasks, the queue holds almost only owner-parked work
  (#93, #248 cost, #91, #9). The next session's closing question should ask
  what comes after.

## Live holds and prior-session evidence

- **#93:** `status:blocked`, engineering go, parked by the owner.
- **#217's fence** is relied on: never promote a control deployment older
  than `dpl_3HhindANFQeUCRv3sYwobXkPBsQd` (`108c99f`). No further scan or
  store write is authorized.
- **Rollback:** `cup` (image before `cuq`) with the same template; the older
  chain is in `dicon_serve/docs/OPERATING_WINDOW.md`.
- **#246 residual:** two sockets routed to different worker VMs each get a
  session.
- **#41 monitor** watches every window; scaling workers in before ingress
  mails "api down". #248 holds the rest of SR-050, parked on cost.
- **Always-on hosting** is planning only
  (`docs/planning/2026-09-27/n3-249/HOSTING_OPTIONS.md`).
- **CSP:** a static-site route that stops being prerendered, or a control page
  that becomes static, loses the strict policy.
- **#155:** its throwaway waitlist row is still there for the owner. **#118**
  remains the prerequisite for the playground waitlist destination.

## Durable audit and verification

[Audit](PRODUCT_AUDIT_2026-09-22.md), [roadmap](PRODUCT_ROADMAP.md),
[original specifications](planning/2026-09-22/README.md),
[implementation receipt](planning/2026-09-22/implementation/PUBLICATION.md).
Issue comments remain authoritative for live residuals.
