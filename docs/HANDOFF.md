# Handoff

Last updated: **2026-09-26** (fourteenth session, 2026-09-25 17:59Z to
2026-09-26 03:30Z: the one authorized read-only scan of the production key
Table ran; #218's attribution and #217's fixed reason landed; #99's staged
sessions are deleted, and the sweep now logs each run's counts)

## Maintenance contract

Every session must leave this file true. Rewrite from measurements at the named
SHAs. Keep next tasks, baseline, pending questions and live holds here; decisions
belong in `dicon_serve/docs/DECISIONS.md`, standing rules in `docs/STANDING.md`,
lessons in `docs/LESSONS.md`, and live task status in GitHub.

## Baseline and current working trees

Latest session: comments dated 2026-09-25/26 session 14 on #218, #217 and
#99. No fleet window, no store write, no migration.

- **#99 sweep read (2026-09-26 03:15Z):** the cron answered 200 at 03:04:19Z.
  The limited user's four staged sessions are gone and 404, and they stayed
  gone after that user was set back to **30 days** (03:17Z), so their rows are
  deleted, not hidden. Whether the cron or this session's own history listing
  (sync-on-view also deletes at retention 0) recorded the deletion is not
  established, and neither is blob removal. The exempt user's erasure is
  `pending`, as expected before its 24 h settle time. Control `42f8ff0` now
  logs `retention_sweep.done` with the run's counts.

- **#218 live scan (spent grant):** one pass at about 18:02Z, pageSize 50:
  79 records, 2 pages, coverage `complete`, all `credential` shape, all
  expired, 76 playground, none revoked. The service's continuation was
  followed on real Azure. The cross-call resume through `validContinuation`
  did not run (79 was under the 100-entry bound) and stays offline-tested.
  No second run without a new grant.
- **#218 attribution (speechrelay-control `dfad728`):** `attributeInventory`
  labels entries `known_api`, `known_playground`, `project_orphan` or
  `unmanaged` from `api_keys` and `playground_grants` only. Nothing calls it.
- **#217 follow-up (speechrelay-control `40615e6`):** the connection-string
  check throws fixed text only.
- Both issues are back to `status:blocked` on the durable replacement-cleanup
  intent (a migration) and a worker-wide quiescence protocol.
- Production: control deployed (Vercel Ready), `/api/health` 200, schema
  level 16/16. CI runs 36173263616 and 36214949342 are green with every
  step run.

| Repository | HEAD | Work |
| --- | --- | --- |
| workspace | session record commit | handoff, records |
| dicon_serve | `05296eb` | DECISIONS: scan grant spent (`8554752`), #93 answer |
| speechrelay-www | `0ce841e` | unchanged |
| speechrelay-docs | `cede4dc` | unchanged |
| speechrelay-play | `5bb56eb` | unchanged |
| speechrelay-control | `42f8ff0` | #218 `dfad728`, #217 `40615e6`, #99 `42f8ff0` |
| speechrelay-status | `904dfff` | unchanged |

CI is green on every HEAD above (read dicon_serve `05296eb`, a
DECISIONS-only commit, with the doctor's probe). Receipts: dicon_serve
`05296eb` `governance_tests: pass`, `text_hygiene: pass`. The
speechrelay-control receipt at `42f8ff0`: every check passes (second run).
The first run at that SHA recorded `test: fail` at load about 5, and its
output was not kept. Plain `pnpm test`, the same with the placeholder
`DATABASE_URL`, and the rerun all passed, so an intermittent test is possible:
if a receipt fails again, keep the output (`pnpm test 2>&1 | tee`) before
rerunning. The full control suite passed locally
(56 files / 514 tests with `--testTimeout=60000`). www, docs, play and status are unchanged and `ok`.

dicon_serve's local branch `research/heat4-serving-20260924` (another
worktree) and the detached `SpeechRelay-lanes/issue-208-core` worktree were not
created by these sessions and were left untouched.

Builds here need `next build --webpack`. Live checks: the workspace
`live-checks` skill. **Run every live check yourself; never ask the owner to
click through one** (owner, 2026-09-25).

## Next session

Runs unattended; nothing below needs the owner. Size: medium, so four tasks,
all on retention and the key store in `speechrelay-control`.

1. **#99: the 2026-09-27 03:00Z sweep, read within the hour.** Start the
   session before 03:00Z and wait in the background (LESSONS). Runtime logs
   are kept only briefly on this plan, so at about 03:10Z run
   `vercel logs --environment production --since <03:00Z> --json` in
   `speechrelay-control` and record the `retention_sweep.done` counts. Then, as
   the exempt user, read `GET /api/account/content-erasure` for `complete`
   (`docs/planning/2026-09-26/sweep-99/sweep.mjs read`, after `live.mjs login`
   for both users). If it is still `pending` with `deletionsAttempted` 0,
   debug from the code before changing anything. Record on #99 which parts are
   observed; blob removal needs a data-plane read this session does not have.
   If the session starts after the log is gone, read the erasure status only
   and carry the log read to the next 03:00Z run.
2. **#218: the reverse direction, offline.** Database keys that are unexpired
   and unrevoked but have no store record, and revocation drift (revoked in
   `api_keys`, not in the store). Claimable only from a `complete` scan: a
   partial scan must report "unknown", never "missing". Read-only, PGlite
   tests, each failing against a mutation. No repair.
3. **#217: a reviewable proposal for the durable replacement-cleanup intent.**
   Posted on #217: the table, its states and transitions, how issuance,
   revocation and account deletion write it, and the exact migration SQL at
   the next free number (recheck `drizzle/meta/_journal.json`; 16 entries
   applied). **Do not commit or push the migration**: a pushed journal entry
   takes `/api/health` to 503 until it is applied (LESSONS). Close by asking
   the owner to authorize the migration with that proposal.
4. **#217: a written quiescence protocol.** How an operator or the worker
   proves that no writer can still publish a key for a deleted account, and
   what evidence completes a deletion. A proposal on #217, reviewed against
   #213's findings (`docs/planning/2026-09-22/recovery-print/213-review.md`),
   with any worker-side part named for dicon_serve. No code unless the
   proposal needs none from the owner.

Then, if time remains: re-read #82, #81 and #248 for any change that makes
them ready (none on 2026-09-25, session 14).

## Pending owner questions

None open. **Reminder every session (owner, 2026-09-25): #93 is parked** until
the owner decides how to serve live traffic; carry a one-line reminder in the
closing questions (answered "Still parked" on 2026-09-25, session 14). Payments (merchant of record, #71) stay decided-later.

## Live holds and prior-session evidence

- **#93:** `status:blocked`, engineering go, parked by the owner. Nothing
  exposed.
- **#217/#218:** blocked on the durable replacement-cleanup intent (schema,
  so a migration needing its own authorization) and a verifiable worker-wide
  quiescence protocol. Built so far: diagnostics, inventory, attribution.
- **#246 residual:** two sockets routed to different worker VMs each get a
  session; windows run one VM.
- **#41 monitor** watches every window: opening is silent; scaling workers in
  before ingress mails "api down". Redeploy with the token in
  `~/.config/speechrelay/cf/workers` (`dicon_serve/deploy/monitor/README.md`).
  #248 holds the rest of SR-050 (metrics, logs, tracing), parked on cost.
- **Storage:** the limited test user is back on 30 days and has no stored
  sessions. The exempt user's whole-history erasure is `pending` until the
  first cron after its settle time (task 1).
- **CSP:** a static-site route that stops being prerendered, or a control page
  that becomes static, loses the strict policy (written in each repo's
  AGENTS.md or `docs/TRAPS.md`).
- **#155:** its throwaway waitlist row is still there for the owner. **#118**
  remains the prerequisite for the playground waitlist destination.

## Durable audit and verification

[Audit](PRODUCT_AUDIT_2026-09-22.md), [roadmap](PRODUCT_ROADMAP.md),
[original specifications](planning/2026-09-22/README.md),
[implementation receipt](planning/2026-09-22/implementation/PUBLICATION.md).
Issue comments remain authoritative for live residuals.
