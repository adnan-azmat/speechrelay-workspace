# Handoff

Last updated: **2026-09-25** (tenth session: #108, #172, #132, #154, #201
and #92 closed live; two history defects fixed; #52 closed by the owner)

## Maintenance contract

Every session must leave this file true. Rewrite from measurements at the named
SHAs. Keep next tasks, baseline, pending questions and live holds here; decisions
belong in `dicon_serve/docs/DECISIONS.md`, standing rules in `docs/STANDING.md`,
lessons in `docs/LESSONS.md`, and live task status in GitHub.

## Baseline and current working trees

Latest session: comments dated 2026-09-25 session 10 on #108, #172, #132,
#154, #201, #92, #53, #52, #99 and #41. Evidence:
[review-session-10/](planning/2026-09-25/review-session-10/) (README table,
logs, screenshots, `checks.mjs`, `review.mjs`).

Production changes this session:

- Fleet window 06:43:58–07:21:19Z (37 min 21 s, about $0.42), image `cuj` on
  both containers, both tiers back at 0 instances, closed-state probe passing.
- speechrelay-control `321a03c` (history times through `LocalTime`, which
  ended React error #418 on `/dashboard/sessions`) and `a1f1afa` (rounded
  audio lengths) deployed by push, CI green with every step run, re-checked
  on production.
- Test users: the exempt user deleted one session (`16f7226f…`) and gained
  six (one 600 s, `b099a019…`). The limited user's **retention is Off**
  (08:10:55Z, staged for task 1); its lifetime allowance reads 2100 s, and its
  grants of 2026-09-25 07:23Z were never used, so they release.

| Repository | HEAD | Work |
| --- | --- | --- |
| workspace | session record commit | handoff, evidence, `live-checks` skill notes, `fleet.sh -o none` |
| dicon_serve | `46b0655` | runbook drain `9575e4a`, owner answers `439835f` and their confirmation |
| speechrelay-www | `e2fda34` | unchanged |
| speechrelay-docs | `73f9b89` | unchanged |
| speechrelay-play | `b1c86a2` | unchanged |
| speechrelay-control | `a1f1afa` | #108 fixes `321a03c`, `a1f1afa` |
| speechrelay-status | `ccf2c00` | unchanged |

dicon_serve's local branch `research/heat4-serving-20260924` (another
worktree) was not created by these sessions and was left untouched.

Builds here need `next build --webpack`. Live checks: the workspace
`live-checks` skill. **Run every live check yourself; never ask the owner to
click through one** (owner, 2026-09-25). A test login revokes that user's
previous cookie (see the skill).

## Next session

Runs unattended; nothing below needs the owner. Size: big (a four-hour fleet
run and a new Cloudflare Worker), so four tasks.

1. **#99: the first sweep deletion and the erasure, after 2026-09-26 03:00Z.**
   As the limited user (retention Off since 08:10Z), list history: its
   sessions (`7aa0bad8…`, `c1ea8b7d…`, `713febe5…`, and `297549f7…` if
   listed) should be gone, and a GET of each 404. Read the exempt user's
   whole-history erasure (`GET /api/account/content-erasure`, `pending` on
   2026-09-25) for `complete`. Then set the limited user back to 30 days.
   Blob removal follows its own 24 h grace; say which parts were observed.
2. **#53: four concurrent 3600 s two-speaker sessions on `cuj`.** One window,
   clip `mix_2spk_3600s.wav`, pass rule as #245's (`words_per_5min.py` in
   `docs/planning/2026-09-25/rollout-245-246/`), lag and memory flat. Read
   first how `dicon_serve/scripts/soak_concurrent.py` takes its bearer (the
   exempt token has no quota, so one token may open four sockets; check).
   Close #53 on a pass; publish nothing (owner). About 70 min, about $0.80.
   If time allows in the same window, run one `journey`-style browser
   session and scale the workers in under it, to see what the playground
   page shows for a drain (#92's one unchecked residual).
3. **#41: the free monitor.** A Cloudflare Worker on a cron trigger that
   checks control `/api/health` (and `api` `/ready` during a window) and
   emails the owner's forwarding address via Email Routing (owner, 2026-09-25).
   First check the machine's Cloudflare credentials can create a Worker and a
   `send_email` binding; stop and ask if anything would cost money or need a
   new account. Prove it by an alert on a forced failure, then silence.
4. **#232: a branded 404 for speechrelay-status.** Small; follows the other
   sites' `not-found.tsx` inside the shared chrome.

Then #228.

## Pending owner questions

None open. **Reminder every session (owner, 2026-09-25): #93 is parked** until
the owner decides how to serve live traffic; carry a one-line reminder in the
closing questions. Payments (merchant of record, #71) stay decided-later.

## Live holds and prior-session evidence

- **#93:** `status:blocked`, engineering go, parked by the owner. Nothing
  exposed.
- **#246 residual:** two sockets routed to different worker VMs each get a
  session; windows run one VM.
- **#41** has no alert channel until task 3; whoever runs a window watches
  the probe.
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
