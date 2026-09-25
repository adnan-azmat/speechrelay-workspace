# Handoff

Last updated: **2026-09-25** (eleventh session: #53, #41 and #232 closed;
#247 found by the #92 drain check; #99's sweep read waits for the 03:00Z cron)

## Maintenance contract

Every session must leave this file true. Rewrite from measurements at the named
SHAs. Keep next tasks, baseline, pending questions and live holds here; decisions
belong in `dicon_serve/docs/DECISIONS.md`, standing rules in `docs/STANDING.md`,
lessons in `docs/LESSONS.md`, and live task status in GitHub.

## Baseline and current working trees

Latest session: comments dated 2026-09-25 session 11 on #53, #41, #232, #92
and #99; new issues #247 and #248. Evidence under
`docs/planning/2026-09-25/`: [soak-53/](planning/2026-09-25/soak-53/),
[monitor-41/](planning/2026-09-25/monitor-41/),
[drain-92/](planning/2026-09-25/drain-92/),
[status-404-232/](planning/2026-09-25/status-404-232/).

Production changes this session:

- Fleet window 10:05:58–12:07:14Z (2 h 1 min, about $1.37), image `cuj` on
  both containers, both tiers back at 0 instances, closed-state probe passing.
  It held the #53 soak (a first 3000 s attempt, then the 3600 s run) and the
  drain check.
- Cloudflare: Worker `speechrelay-monitor` deployed (free plan, cron every
  5 min, secret `ALERT_TO`), and the account's `workers.dev` subdomain
  `speechrelay` registered for the upload. The owner received the monitor's
  test mails; it also mailed "api down" (12:05Z) and "api recovered" (12:10Z)
  around the drain check, which is correct behaviour.
- Test users: the exempt user gained nine recorded sessions (four 3000 s,
  four 3600 s, one ~95 s drained browser session), all at 30-day retention.
  The limited user is untouched: **retention still Off** (since 2026-09-25
  08:10:55Z), lifetime allowance 2100 s.

| Repository | HEAD | Work |
| --- | --- | --- |
| workspace | session record commit | handoff, evidence, `live-checks` skill notes |
| dicon_serve | `8c4ddd2` | #41 monitor `1ee85f7`, DECISIONS `43ffb13` and `8c4ddd2` |
| speechrelay-www | `e2fda34` | unchanged |
| speechrelay-docs | `73f9b89` | unchanged |
| speechrelay-play | `b1c86a2` | unchanged |
| speechrelay-control | `a1f1afa` | unchanged |
| speechrelay-status | `904dfff` | #232 branded 404 |

Receipts: speechrelay-status `904dfff` ok. dicon_serve `8c4ddd2` records
`governance_tests: unknown` from the doctor's 10 s cap at load 18; run
directly, 17 passed. speechrelay-control `a1f1afa` stays `stale`: at load 18
`history-continuation.test.ts` times out at vitest's 5 s and passes all 23
with `--testTimeout=60000`; CI on that SHA is green.

dicon_serve's local branch `research/heat4-serving-20260924` (another
worktree) was not created by these sessions and was left untouched.

Builds here need `next build --webpack`. Live checks: the workspace
`live-checks` skill. **Run every live check yourself; never ask the owner to
click through one** (owner, 2026-09-25).

## Next session

Runs unattended; nothing below needs the owner. Size: medium, so four tasks.

1. **#99: the first sweep deletion and the erasure (after 2026-09-26
   03:00Z).** As the limited user (retention Off), list history: its sessions
   (`7aa0bad8…`, `c1ea8b7d…`, `713febe5…`, and `297549f7…` if listed) should be
   gone, and a GET of each 404. Read the exempt user's whole-history erasure
   (`GET /api/account/content-erasure`, `pending` on 2026-09-25) for
   `complete`. Then set the limited user back to 30 days. Blob removal follows
   its own 24 h grace; say which parts were observed.
2. **#247: the playground's drain copy.** Warn on `drain.notice`; title a
   service-cancelled completion as ended early, not complete; drop "fleet"
   from visitor copy. speechrelay-ui skill, tests that fail on the old code,
   screenshots at 375/768/1440 and focus evidence; a push deploys play. Then
   a short window (about 10 min) to re-run
   `docs/planning/2026-09-25/drain-92/drain.mjs`; the monitor will mail "api
   down"/"recovered" during it, which is expected.
3. **#228: enforce the strict script CSP with build-time hashes** (owner,
   2026-09-24: hashes, enforced, no report endpoint) on www, docs, play and
   control. Acceptance is in the issue: no `'unsafe-inline'`/`'unsafe-eval'`,
   no console violation on the named pages, `cache-control` unchanged on the
   static sites. Measure in a browser on production after each push.
4. **Review sweep: #238, #173, #177, #143, #142, #148, #193, #35, #43, #195**
   sit in `status:review`, most for days after landing. For each, re-read the
   acceptance and last comment, check it against current code and production,
   and either close it with the evidence or write the exact remaining gap and
   set `status:ready` or `status:blocked`. #195 is brand work the owner already
   approved; closing it changes nothing visual.

Then #218 and #217 (control credential recovery), once their blockers are read.

## Pending owner questions

None open. **Reminder every session (owner, 2026-09-25): #93 is parked** until
the owner decides how to serve live traffic; carry a one-line reminder in the
closing questions (answered "Still parked" on 2026-09-25, session 11).
Payments (merchant of record, #71) stay decided-later.

## Live holds and prior-session evidence

- **#93:** `status:blocked`, engineering go (and #53 now passes), parked by
  the owner. Nothing exposed.
- **#246 residual:** two sockets routed to different worker VMs each get a
  session; windows run one VM.
- **#41 monitor** watches every window: opening is silent; scaling workers in
  before ingress mails "api down". Redeploy with the token in
  `~/.config/speechrelay/cf/workers` (`dicon_serve/deploy/monitor/README.md`).
  #248 holds the rest of SR-050 (metrics, logs, tracing), parked on cost.
- **Storage:** a deletion by the retention sweep is still unobserved (task 1).
- **#87** refusals and ownership are verified live at the worker and at
  control. API access stays closed.
- **#155:** its throwaway waitlist row is still there for the owner. **#118**
  remains the prerequisite for the playground waitlist destination.

## Durable audit and verification

[Audit](PRODUCT_AUDIT_2026-09-22.md), [roadmap](PRODUCT_ROADMAP.md),
[original specifications](planning/2026-09-22/README.md),
[implementation receipt](planning/2026-09-22/implementation/PUBLICATION.md).
Issue comments remain authoritative for live residuals.
