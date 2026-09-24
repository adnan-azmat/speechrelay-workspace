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

**Runs unattended** (owner asleep; DECISIONS "The overnight session builds #93
launch readiness…"): take the recommended option on every choice, do not
wait for answers, and leave any question needing new authority in "Pending
owner questions". Never launch publicly.

1. **#239 rollout** (approved, DECISIONS "Roll #239's worker fix…"): CI
   `workflow_dispatch` with `publish` on dicon_serve `main`, pin the digest,
   redeploy with only the image changed after a what-if (the
   `sr240-image-cug` procedure and the AGENTS.md trap on whole-template
   redeploys), then a ≤30 min pass: `retention_seconds: 12345` is refused as
   `validation`, and a normal recorded session completes and appears in
   history. Close #239 if both pass. Do this first: #93's receipt should
   name the image that will launch.
2. **#93 launch readiness, the big task** (owner-chosen; stop at go/no-go,
   never launch). Claim #93 and write its checklist before starting.
   - **Release receipt:** a matrix of every repository's deployed SHA, the
     worker image digest, deployment name and parameters (no IDs), the
     contract fixture versions, Neon migration level and Vercel env *names*.
     Each row gets how it was read and when.
   - **Live acceptance on production** with the test login (#238) in fleet
     windows (standing fleet rule; capacity 0 after each, hours reported),
     each item with dated evidence: record on and record off; own history;
     non-empty transcript and audio downloads; foreign-account denial (a
     second principal: use the #87 method if test-login has one user);
     erasure; shortened retention; exhausted allowance not renewed by a new
     tab or token replay (with an account that is not exempt, or say why it
     could not be run); busy, offline and refused states truthful (includes
     **#241**, fix it); stopping releases capacity. Reuse
     `docs/planning/2026-09-24/fleet-pass-6/pass.mjs` and
     `storage-107/proof.mjs`; read LESSONS on scripted playground runs first.
   - **Fix every defect found** in its owning repository, with tests, UI
     skill evidence where UI changes, and push per task.
   - **Rollback instructions** for each layer (Vercel promote-previous per
     site, previous image digest redeploy, fleet to 0), tested where it is
     free to test (for example a Vercel rollback of a site to its current
     deployment).
   - **#92 runbook:** opening and closing an operating window, checks, cost,
     what to do on the known failure modes. **#41 minimum:** a
     credential-free readiness probe script and a documented alert design
     with no new spending; ask for any paid channel in the handoff.
   - **Go/no-go report** in `docs/planning/<date>/launch-93/`: each #93
     acceptance item pass, fail or not run, the owner's remaining steps
     (the OAuth return #130, mailboxes, the launch decision and exposure
     approval), cost of an always-on fleet. Publish it as an artifact for the
     owner to read in the morning.
3. **#52/#53 capacity run** (approved, ≤4 h, ≤$3): follow PLAN.md on the new
   image. Its wall-clock waits can overlap #93 work. Throwaway resource
   group, three sequential `F16als_v6` VMs plus a `B2ts_v2` driver, deleted
   the same day; production stays at 0. Invoke the `azure-proof-deploy`
   skill first. Record per-machine results; no SLA claim.

Then #236, #232, #228, and the 14 s mid-stream stall from #240 if it recurs
(three sessions this pass ended normally). **#130** waits for a session the
owner attends.

## Pending owner questions

No owner input needed for the next session: #239's rollout, #93 readiness
and the #52/#53 run are approved, and it stops before launch.
Payments wait for the owner's merchant-of-record choice, which also settles
governing law and any liability cap.

## Live holds and prior-session evidence

- **#239:** control half live; the worker half is committed (`0380c7b`) but
  runs only after task 1's rollout.
- **#130:** only the owner's OAuth return with the fleet up remains; it waits
  for a session the owner attends.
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
