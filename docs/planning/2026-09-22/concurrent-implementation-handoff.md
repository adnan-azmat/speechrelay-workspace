# Handoff

Last updated: **2026-09-22** (sixth session)

## Maintenance contract

Every session must leave this file true. Every session rewrites this file from
measurements made at the named SHAs. It keeps the next tasks, the measured
baseline, pending owner questions and live holds; owner decisions belong in
`dicon_serve/docs/DECISIONS.md`, standing rules in `docs/STANDING.md`, and
lessons in `docs/LESSONS.md`.

## Baseline — measured 2026-09-22 (sixth session)

- `dicon_serve` `eb29c64` — unchanged this session, **but its working tree is
  dirty**: `docs/DECISIONS.md` carries an uncommitted owner decision made during
  this session by the parallel product audit ("delegate routine UI acceptance").
  Preserve it; see Live holds. The core doctor reports the governance tests and
  text hygiene passing at `eb29c64`; CI green.
- `speechrelay-www` `1ca0fa9` — unchanged. 226 tests in 25 files; the full check
  set, receipts and CI stay as the previous session recorded.
- `speechrelay-docs` `619fb8a` — unchanged; CI green.
- `speechrelay-control` `3b1ba2e` — #173. 381 tests in 47 files; `format:check`,
  `lint`, `typecheck`, `text-hygiene`, `doctor` and build with the placeholder
  `DATABASE_URL` pass; `check-bundle` reports no prerendered page routes to
  check. Receipt at `3b1ba2e`. Deployed by push (`speechrelay-app`). CI green.
- `speechrelay-play` `f02dbfd` — #151. 232 tests in 22 files and 43 Chromium e2e
  tests; the full check set passes; `check-bundle` reports `/` at 591.6 kB raw /
  183.7 kB gzipped against 200 kB, and the route chunk `page-*.js` at 31,127
  bytes raw / 10,548 gzipped (it was 38,387 raw before the change). Receipt at
  `f02dbfd`. Deployed by push. CI green.
- `speechrelay-status` `0fba1fe` — #182. 91 tests in 10 files; the full check set
  passes; receipt at `0fba1fe`. Not deployed. CI green.
- Workspace: 32 passed with
  `/home3/adnan/conda-envs/dicon-cpu/bin/python -m pytest tests -q`.
  `workspace_doctor.py --probe-github` reports all six repositories clean (bar
  the `dicon_serve` doc edit above), their doctors green and CI success on every
  default branch.

## This session

**#151, #173 and #182 are implemented, pushed and left `status:review`.**

- **#151 — the playground is now a server shell around a capture-time island**
  (play `f02dbfd`). `page.tsx` renders the h1, intro, preflight, replay, How it
  works and the speaker-limit notice, and slots that copy back into the island
  through `staticSections` so the reading order is unchanged. `StreamSession`,
  `PcmResampler` and the worklet source load on the Start press; the level
  helpers moved to `src/lib/level.ts`. A failed chunk load shows the error state
  instead of staying on "checking", with a regression test. The route chunk fell
  from 38,387 to 31,127 bytes raw and first-load from 185.8 to 183.7 kB gzipped.
  **The issue's "below 10 kB raw" target is not met and the issue says so:** the
  18.2 kB baseline predated #174/#176/#188/#189/#201, and the interactive island
  alone is ~17.7 kB minified. The issue asks whether to re-derive or drop the
  number.
- **#173 — one key inventory with row-local actions** (control `3b1ba2e`).
  `KeyTable` became `KeyInventory` (`key-inventory.tsx`): active and revoked keys
  in one rule-separated list, each row carrying its label, key id, created, last
  used, status and, for an active key, its revoke action. #157's confirmation,
  pending, Escape, focus-restore and one-time-token behaviour is the same code
  moved. Dates go through `LocalTime`, which also removes the server-timezone
  formatter. Rows stack below 48rem; a 64-character unbroken label now wraps
  rather than widening the page (the adversarial review found that defect after
  the first render had looked clean).
- **#182 — the status scaffold cannot look live** (status `0fba1fe`). The page
  renders a component's state only from an explicit `StatusSource`; the
  scaffold's source is `none`, so every component and the overall area read "Not
  monitored yet" and the incident area says data is not configured. A live
  source must state each component; an unstated component stays unobserved and a
  partial reading makes no overall claim. The layout gained an overall-state
  area, component groups and a separate incident history, with a shape plus text
  for every state, and the cards became rule-separated rows.
- **Adversarial review passes** ran for all three changes. They confirmed the
  measurable claims, found the #173 long-label overflow, two latent copy-seam
  defects and stale pointers in #182, and the composition-order change in #151
  (fixed with the `staticSections` slot). The chunk-failure handling in #151 was
  added before review and its test was mutation-checked.
- **The parallel product audit filed #202–#213** at today's SHAs and the owner
  selected "Delegate routine UI acceptance"; both are recorded in Live holds.
  The audit read the code this session pushed (`#203`/`#204` name play
  `f02dbfd`, `#205`/`#206` name control `3b1ba2e`).
- **Lessons recorded:** a numeric acceptance target goes stale as the codebase
  grows (re-measure the baseline before treating a target as the goal), and
  removing a scrolling container removes its overflow fallback (re-measure with
  the worst input the API accepts).

## Next session

**#203, then #206, then a routine UI acceptance pass under the 2026-09-22 owner
decision.** All three need no owner action.

1. **#203 — bound and cancel playground startup without leaking microphone
   capture** (P1, play, baseline `f02dbfd`). `fetchAccount`, `fetchFleetStatus`
   and `fetchTokenAndConnect` have no abort or deadline; `beginCapture` waits on
   account/fleet/imports and the token follows microphone setup; `StreamSession`
   has no acceptance watchdog. #201 already bounds finishing and must not be
   rebuilt. Keep the #151 server-shell/island split and its dynamic-import
   boundary intact.
2. **#206 — recover settings and deletion actions from uncertain mutation
   outcomes** (P1, control, baseline `3b1ba2e`). `dashboard/requests.ts`
   collapses failed HTTP and network outcomes to null while the retention,
   erasure and account-deletion panels claim nothing changed; the existing GET
   retention and GET erasure routes can reconcile. Do not run a live destructive
   operation.
3. **Routine UI acceptance pass under the 2026-09-22 decision** (cross-repo, no
   code unless a check finds a defect). Take the `status:review` items with no
   live-fleet or storage dependency, record screenshots at 375, 768 and 1440px
   plus keyboard/focus checks, post the evidence and close the ones whose
   criteria verify: #179/#177 (all five front ends), #113/#114 (www, control),
   #127/#133/#140 and #153/#181/#121/#122/#180 (docs), #167/#193's print and
   address-bar checks, #182 (drive the built status app) and #125/#160/#162's
   non-live half. Leave mixed issues with unverified live criteria open
   (#189, #201, #142, #143's dashboard half, #172/#108/#132, #107) and do not
   start the fleet solely for a check. A fixture result is never live proof.

If #203 runs long, finish it rather than starting another; there is no half-done
work to pick up.

## Pending owner question

None for the next session. No question was asked this session, and none of the
three tasks needs an answer first.

## Live holds

- **The 2026-09-22 "delegate routine UI acceptance" decision is uncommitted in
  `dicon_serve/docs/DECISIONS.md`**, written by the parallel audit session. Do
  not discard or overwrite it; commit it as the owner's when next in
  `dicon_serve` after confirming it is complete. Until it is durable, the next
  session may still do the acceptance work above but should post evidence and
  leave the closing to a session that can cite the committed record.
- #151 is `status:review` at play `f02dbfd` and deployed. The split needs no
  owner look; the only open item is the issue's stale sub-10 kB target and
  whether to re-derive or drop it.
- #173 is `status:review` at control `3b1ba2e` and deployed. Screenshots exist at
  the three widths; a real signed-in keyboard/focus pass waits on #107, so the
  acceptance pass should treat its structural criteria as verified and its live
  criteria as open.
- #182 is `status:review` at status `0fba1fe`; not deployed. It can be accepted
  from the built static app with a browser keyboard pass.
- #203, #204, #205 (play), #206, #207, #212, #213 (control), #209 (docs), #210
  (www), #208 (cross-repo) and #202 (cross-repo) are the audit's new ready
  issues, baselines at today's SHAs. #202 is the invited design-skills work and
  needs a scoping decision before implementation.
- #107 remains held by the owner. Production schema is level with the code at
  `0014`, but storage is not enabled and `store_content` still refuses it.
  #172, #108, #132 and #143's dashboard half wait on the same thing.
- #201 remains in review at play `f02dbfd` until a Finish flow is run against a
  running fleet; #142's long-session screenshot and #189's finished-session
  hand-off wait for the same. Do not start the fleet solely for them. #196
  remains research-only.
- Routine visual review items still open: #179/#177, #113/#114, #127/#133/#140,
  #153/#181/#121/#122/#180, #167/#193, #125 (report-only CSP residual) / #160
  (deploy-visibility spot-check) / #162, #143/#158. The acceptance pass above
  takes them in order.
- #116, #117, #137, #138, #155, #157, #159, #191 are closed. The waitlist table
  holds the one throwaway live-check row from #155, for the owner to export or
  remove when access opens. #118 remains the prerequisite for the playground's
  waitlist link to reach the page at all.
