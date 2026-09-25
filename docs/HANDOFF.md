# Handoff

Last updated: **2026-09-25** (eighth session: #244 and #243 closed live;
#245 fixed offline; #246 found; rollout approved; the owner attends next)

## Maintenance contract

Every session must leave this file true. Rewrite from measurements at the named
SHAs. Keep next tasks, baseline, pending questions and live holds here; decisions
belong in `dicon_serve/docs/DECISIONS.md`, standing rules in `docs/STANDING.md`,
lessons in `docs/LESSONS.md`, and live task status in GitHub.

## Baseline and current working trees

Latest session: comments dated 2026-09-25 session 8 on #244, #243, #245,
#246, #93, #236 and #130. Evidence:
[allowance-244/](planning/2026-09-25/allowance-244/) (live checks, script,
worker logs, screenshot) and
[long-session-245/](planning/2026-09-25/long-session-245/) (before/after
decodes, selection replay).

Production changes this session:

- speechrelay-control `fe7d1b7` (#243) and `0f8f001` (#244) deployed by
  push; no migration.
- Fleet window 01:45:57–02:06:42Z (20 min 45 s, about $0.24), both tiers
  back at 0, closed-state probe passing. Worker image unchanged (`cuh`).
- The limited test user took five grants 01:50–01:58Z (three never used,
  which release after their tokens expire, #154) and has three sessions of
  history; its lifetime allowance read 2475 s afterwards.

| Repository | HEAD | Work |
| --- | --- | --- |
| workspace | session record commit | handoff, evidence, lessons, doctor's 3–5 task rule |
| dicon_serve | `9a04445` | #245 harness and selector fix `dfc0dae`, decisions, a trap |
| speechrelay-www | `e2fda34` | unchanged |
| speechrelay-docs | `5ee7b16` | unchanged |
| speechrelay-play | `b1c86a2` | unchanged |
| speechrelay-control | `0f8f001` | #243 history order, #244 limited test user |
| speechrelay-status | `ccf2c00` | unchanged |

dicon_serve's local branch `research/heat4-serving-20260924` (another
worktree) was not created by these sessions and was left untouched.

Builds here need `next build --webpack`. Scripted live runs: read LESSONS
("A scripted live playground session wastes grants…", "Every account an
agent can drive…") first; `allowance-244/allowance.mjs` is the working
script for both test users.

## Next session

**The owner attends** (DECISIONS 2026-09-25, "Roll out the #245 and #246
worker fixes…"). Size: big (one rollout and a long window), so four tasks.

1. **#246: one quota-bearing token, one live session.** In dicon_serve,
   refuse a second concurrent session on the same quota-bearing key at
   admission, across both containers on a host (the shared host slot
   directory), with a test that opens two sockets on one key; exempt and
   fleet principals are unaffected. Commit and push; CI green.
2. **Roll out #245 + #246 and verify live (approved).** Publish the image
   from dicon_serve `main` through CI, redeploy only the image after a
   `what-if` (ingress 0, the `sr239-image-cuh` procedure; add the digest to
   `check_deploy_assets.py`). One window of at most about 90 min: two sockets
   on one limited-user token (the second refused before audio), then a 3600 s
   two-speaker soak of the #245 clip through `api.speechrelay.online` as the
   #238 test user (token lifetime is 10 min; admission is what it checks),
   counting words per 5 min by `audio_end_s`. Close #245 and #246 on the
   results; capacity 0 and hours reported.
3. **#130 with the owner, in the same window:** the OAuth return, the live
   cross-account check at control, and the owner's confirmation that the
   privacy and contact mailboxes are monitored. Then update #93's go/no-go.
4. **#236: API.md states the session bounds and key format** (owner: keep
   them public). Add them with their code sources in dicon_serve
   `docs/API.md`; check speechrelay-docs' parity test still pins them.

Then #232 and #228.

## Pending owner questions

None open. Decided later by the owner: the operating model at launch
(windows or always on), public exposure and the launch itself (#93), and an
alert channel (#41). Payments still wait for the merchant-of-record choice.

## Live holds and prior-session evidence

- **#93:** `status:blocked`. The allowance item ran: the daily limit and
  sequential replay hold; concurrent replay is #246. Remaining owner steps:
  #130, mailboxes, operating model, exposure and launch. Nothing exposed.
- **#245:** fixed in code (`dfc0dae`), verified offline; production still
  runs `cuh`. No long-session claim until task 2's soak passes. The second
  speaker keeps words but changes label when Sortformer moves slots.
- **#92** is in review (the drain hook before scale-in is unverified).
  **#41** has no alert channel; whoever runs a window watches the probe.
- **Storage** (#107 closed): a deletion by the retention sweep is still
  unobserved; the #238 test user's whole-history erasure (requested
  2026-09-24 16:58Z) should read `complete` after the 2026-09-26 03:00Z cron
  — check it.
- **#87** refusals and ownership are verified live at the worker. API access
  stays closed. **#201:** the stalled path was not reproduced.
- **#155:** its throwaway waitlist row is still there for the owner. **#118**
  remains the prerequisite for the playground waitlist destination.

## Durable audit and verification

[Audit](PRODUCT_AUDIT_2026-09-22.md), [roadmap](PRODUCT_ROADMAP.md),
[original specifications](planning/2026-09-22/README.md),
[implementation receipt](planning/2026-09-22/implementation/PUBLICATION.md).
Issue comments remain authoritative for live residuals.
