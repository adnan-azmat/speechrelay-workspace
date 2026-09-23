# Handoff

Last updated: **2026-09-23** (#233 measured, fixed in code and closed; its
rollout, #234, is approved for the next session)

## Maintenance contract

Every session must leave this file true. Rewrite from measurements at the named
SHAs. Keep next tasks, baseline, pending questions and live holds here; decisions
belong in `dicon_serve/docs/DECISIONS.md`, standing rules in `docs/STANDING.md`,
lessons in `docs/LESSONS.md`, and live task status in GitHub.

## Baseline and current working trees

Latest session: [#233 long-session tail](planning/2026-09-23/session-tail/README.md).
Prior: [chrome and identity acceptance](planning/2026-09-23/chrome-acceptance/README.md).
No migration, storage/API activation or legal change happened. One bounded,
owner-approved live pass ran (below); the fleet is back at capacity 0.

| Repository | HEAD | Work |
| --- | --- | --- |
| workspace | session record commit | This handoff, a standing fact and the evidence folder |
| dicon_serve | `c90242a` | #233 harness, end-of-stream fix, completion log, log capture, records |
| speechrelay-www | `7c1a5a9` | unchanged; deployed |
| speechrelay-docs | `4c9eed8` | unchanged; deployed |
| speechrelay-play | `6164356` | unchanged; deployed |
| speechrelay-control | `564594d` | unchanged; deployed |
| speechrelay-status | `7aab6a8` | unchanged; undeployed |

All four consumers pin www producer `7c1a5a9`. Production Neon has 16 applied
migrations (`0000`–`0015`). Builds here need `next build --webpack`. Runs are
rationed: push each repository once per finished task and the workspace once
per session. **The fleet still runs the image from before the #233 fix.**

## This session

- **#233 closed.** Measured on Slurm with real recordings, at 1× over the
  WebSocket, on a service pinned to one worker's 8 cores:
  - A (no right context at Finish) confirmed: ending mid-word lost 1–2
    complete words. Fixed in `b2e27ff` by appending 2.4 s of silence once at
    the end of a stream; reported audio and billing are unchanged. The
    checkpoint-tier test fails on the old engine and passes on the fix.
    Finish now takes 1.25–1.43 s instead of 0.31–0.46 s.
  - B (diarizer tail) and C (per-session growth) refuted: lag slopes
    0.000–0.003 s/s over 120 s, CPU flat after ~60 s of warm-up.
  - The worker now logs `session.completed`; `scripts/capture_worker_logs.sh`
    saves logs before scale-in (DEPLOYMENT.md).
- **Live pass** (AZURE_VALIDATION §29): 15:42:23Z–16:12:26Z, about $0.34. Five
  signed-in website sessions, scripted headless from a session file the owner
  saved; all clean, no lag growth, no tail loss. The account's daily limit
  (about five sessions) stopped the mid-speech runs. The file was deleted.
- **Filed:** #234, rolling the fix to the fleet. Evidence from the live pass
  was added to #201 and #142.

## Next session

1. **#234: roll the #233 fix to the fleet and check it live.** Approved
   (DECISIONS 2026-09-23, "Roll the #233 fix to the fleet").
   - Ask the owner at the start to save a fresh session file with
     `docs/planning/2026-09-23/session-tail/signin.mjs` into
     `/home3/adnan/data/TS_ASR/session_tail/live/` (`chmod 700`). Delete it
     after the pass.
   - Publish the image from `main` (CI `workflow_dispatch` with `publish`),
     point the fleet at the digest, run `check_deploy_assets.py`.
   - Scale both tiers to 1 for at most one hour, with a timer that returns them
     to 0. Run at least three mid-speech endings through the website with
     `live-play.mjs` (set `CLIP_SECONDS` to end inside a word), stay within
     about five sessions, and compare tails with the offline decodes in
     `/home3/adnan/data/TS_ASR/session_tail/run-13981`. Save worker logs
     before scale-in; record hours and cost in AZURE_VALIDATION.
2. **#229: move the docs topics into a sidebar;** one label, Pricing, has two
   targets. Front-end work: UI skill, 375/768/1440 screenshots and keyboard
   evidence.
3. **#230: rewrite the docs for callers, not implementers.** Same repository
   and area as #229; do it after #229.

## Pending owner questions

No owner input needed for the next session beyond saving the session file for
#234. #167's remaining checks need a signed-in dashboard run; it can use the
same session-file approach during #234's pass if the owner agrees then.
Raising the ingress tier again after #234 needs its own approval.

## Live holds and prior-session evidence

- **#107 stays held.** Storage is not enabled and `store_content` refuses it.
  #172, #108, #132 and the dashboard half of #143 stay under the same gate.
  - `GET /api/sessions` does not check `CONTENT_STORAGE_LIVE`. A direct
    production call runs the scan against the configured container. The
    dashboard does not call it while storage is off.
  - Legal edits, CRON_SECRET, monitored-mailbox confirmation, owner-driven
    OAuth and the release receipt keep their rules.
- **#87** stays P0 and blocked on deployed worker verification. API access stays
  closed. The #93 release bar is not silently changed.
- **#201 finishing timeout, #142 long-session client cost, #189 finished-session
  handoff:** ~120 s evidence is on #201 and #142; longer sessions still need
  the running-fleet evidence already specified.
- **#173** (speechrelay-control `3b1ba2e`): its signed-in keyboard pass waits
  on #107.
- **#151, #180, #193, #219:** as recorded in their issues.
- **#155:** its earlier throwaway waitlist row is still there for the owner.
  **#118** stays the prerequisite for the playground waitlist destination.

## Durable audit and verification

[Audit](PRODUCT_AUDIT_2026-09-22.md), [roadmap](PRODUCT_ROADMAP.md),
[original specifications](planning/2026-09-22/README.md),
[implementation receipt](planning/2026-09-22/implementation/PUBLICATION.md).
Issue comments remain authoritative for live residuals.
