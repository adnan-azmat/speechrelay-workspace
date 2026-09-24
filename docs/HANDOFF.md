# Handoff

Last updated: **2026-09-24** (sixth session: #240, #189 and #237 verified live
and closed; #239 fixed in both repositories, worker half not yet rolled; the
#52/#53 plan approved)

## Maintenance contract

Every session must leave this file true. Rewrite from measurements at the named
SHAs. Keep next tasks, baseline, pending questions and live holds here; decisions
belong in `dicon_serve/docs/DECISIONS.md`, standing rules in `docs/STANDING.md`,
lessons in `docs/LESSONS.md`, and live task status in GitHub.

## Baseline and current working trees

Latest session: #240, #189, #237 and #239 comments dated 2026-09-24 session 6.
Evidence: [fleet-pass-6/](planning/2026-09-24/fleet-pass-6/) (`pass.mjs`,
screenshots, worker logs) and [centre-237/](planning/2026-09-24/centre-237/).
Capacity plan: [capacity-52-53/PLAN.md](planning/2026-09-24/capacity-52-53/PLAN.md).

Production changes this session: fleet (both tiers) up 14:22:18–14:37:16Z
(14 min 58 s, about $0.17), back at capacity 0 with 0 instances confirmed.
Control `b2232fc` deployed by push (`/api/health` level, 16 of 16). No
migration, no image change: **the fleet still runs `cug`**.

| Repository | HEAD | Work |
| --- | --- | --- |
| workspace | session record commit | handoff, evidence, capacity plan, lesson |
| dicon_serve | `5f63d40` | #239 worker check `0380c7b`, DECISIONS, log filter |
| speechrelay-www | `e2fda34` | unchanged |
| speechrelay-docs | `5ee7b16` | unchanged |
| speechrelay-play | `9d1901d` | unchanged |
| speechrelay-control | `b2232fc` | #239 effective retention |
| speechrelay-status | `ccf2c00` | unchanged |

dicon_serve's local branch `research/heat4-serving-20260924` (HEAT serving
prototype, checked out in another worktree) was not created by these sessions
and was left untouched.

Builds here need `next build --webpack`. A scripted live playground run needs
the checks in LESSONS ("A scripted live playground session wastes grants…").

## Next session

1. **#239 rollout** (approved, DECISIONS "Roll #239's worker fix…"): CI
   `workflow_dispatch` with `publish` on dicon_serve `main`, pin the digest,
   redeploy with only the image changed after a what-if (the
   `sr240-image-cug` procedure and the AGENTS.md trap on whole-template
   redeploys), then a ≤30 min pass: `retention_seconds: 12345` is refused as
   `validation`, and a normal recorded session completes and appears in
   history. Close #239 if both pass. **The owner will join this pass for
   #130** (owner, 2026-09-24): once `/ready` is 200, ask them to sign in with
   Google or GitHub on play.speechrelay.online and report whether they land
   back with Start microphone offered; close #130 if so.
2. **#52/#53 capacity run** (approved, ≤4 h, ≤$3): follow PLAN.md on the new
   image. Throwaway resource group, three sequential `F16als_v6` VMs plus a
   `B2ts_v2` driver, deleted the same day; production stays at 0. Invoke the
   `azure-proof-deploy` skill first. Record per-machine results; no SLA
   claim.
3. **#241:** play's copy for `forbidden`/`validation`/`internal` refusals
   (UI skill). Do it first if task 1 or 2 is blocked.

Then #236, #232, #228, and the 14 s mid-stream stall from #240 if it recurs
(three sessions this pass ended normally).

## Pending owner questions

No owner input needed for the next session; both fleet tasks are approved.
Payments wait for the owner's merchant-of-record choice, which also settles
governing law and any liability cap.

## Live holds and prior-session evidence

- **#239:** control half live; the worker half is committed (`0380c7b`) but
  runs only after task 1's rollout.
- **#130:** only the OAuth return with the fleet up remains; the owner will
  do it during next session's #239 pass.
- **#241:** found live in session 6: a `forbidden` refusal ends in a bounded
  state but with the wrong copy ("Code 0", Try again).
- **Storage is released** (#107 closed). Unobserved: a deletion by the sweep,
  and the removal of old blob versions (the agent cannot list them).
- **#87** refusals and ownership are verified live. API access stays closed.
- **#201:** normal ending verified live; the stalled path was not reproduced.
- **#142, #151, #173, #180, #193, #219:** as recorded in their issues.
- **#155:** its throwaway waitlist row is still there for the owner. **#118**
  remains the prerequisite for the playground waitlist destination.

## Durable audit and verification

[Audit](PRODUCT_AUDIT_2026-09-22.md), [roadmap](PRODUCT_ROADMAP.md),
[original specifications](planning/2026-09-22/README.md),
[implementation receipt](planning/2026-09-22/implementation/PUBLICATION.md).
Issue comments remain authoritative for live residuals.
