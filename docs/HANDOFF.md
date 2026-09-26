# Handoff

Last updated: **2026-09-25** (fourteenth session: the one authorized read-only
scan of the production key Table ran; #218's attribution step and #217's
fixed-reason fix landed and are deployed; #99's sweep read was waited for in
session, see task 1)

## Maintenance contract

Every session must leave this file true. Rewrite from measurements at the named
SHAs. Keep next tasks, baseline, pending questions and live holds here; decisions
belong in `dicon_serve/docs/DECISIONS.md`, standing rules in `docs/STANDING.md`,
lessons in `docs/LESSONS.md`, and live task status in GitHub.

## Baseline and current working trees

Latest session: comments dated 2026-09-25 session 14 on #218, #217 and #99.
No fleet window, no store write, no migration.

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
  level 16/16. CI run 36173263616 is green with every step run.

| Repository | HEAD | Work |
| --- | --- | --- |
| workspace | session record commit | handoff, records |
| dicon_serve | `05296eb` | DECISIONS: scan grant spent (`8554752`), #93 answer |
| speechrelay-www | `0ce841e` | unchanged |
| speechrelay-docs | `cede4dc` | unchanged |
| speechrelay-play | `5bb56eb` | unchanged |
| speechrelay-control | `40615e6` | #218 `dfad728`, #217 `40615e6` |
| speechrelay-status | `904dfff` | unchanged |

CI is green on every HEAD above (read dicon_serve `05296eb`, a
DECISIONS-only commit, with the doctor's probe). Receipts: dicon_serve
`05296eb` `governance_tests: pass`, `text_hygiene: pass`. The
speechrelay-control receipt at `40615e6` stays `stale`: format, lint,
typecheck and build pass; test fails at the 5 s vitest default under load 25,
as in sessions 12 and 13, and CI's `pnpm test` on that SHA is green. The full
control suite passed locally (56 files / 513 tests with
`--testTimeout=60000`). www, docs, play and status are unchanged and `ok`.

dicon_serve's local branch `research/heat4-serving-20260924` (another
worktree) and the detached `SpeechRelay-lanes/issue-208-core` worktree were not
created by these sessions and were left untouched.

Builds here need `next build --webpack`. Live checks: the workspace
`live-checks` skill. **Run every live check yourself; never ask the owner to
click through one** (owner, 2026-09-25).

## Next session

Runs unattended; nothing below needs the owner. Size: medium, so four tasks,
all on retention and the key store in `speechrelay-control`.

1. **#99: the first sweep deletion and the erasure, if still open.** Read #99's
   last comment first: session 14 waited in session for the 2026-09-26 03:00Z
   cron and may have done this. If not, and it is after a 03:00Z cron: as the
   limited user (retention Off since 2026-09-25 08:10:55Z), list history; its
   sessions (`7aa0bad8…`, `c1ea8b7d…`, `713febe5…`, and `297549f7…` if
   listed) should be gone, and a GET of each should 404. Read the exempt
   user's whole-history erasure (`GET /api/account/content-erasure`) for
   `complete`. Then set the limited user back to 30 days. If the session
   starts before 03:00Z, wait for the cron in the background (LESSONS). If the
   sweep deleted nothing, debug from the cron's logs before changing code.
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
- **Storage:** see task 1 for whether a deletion by the retention sweep has
  been observed and whether the limited test user is back on 30 days.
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
