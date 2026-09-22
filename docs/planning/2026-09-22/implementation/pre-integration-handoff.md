# Handoff

Last updated: **2026-09-22** (sixth implementation session and product audit handoff)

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

The audit is synchronized as #202–#213. Preserve the concurrent session's
P1-first recommendation, then establish skills and continue the playground:

1. **#203 — bounded/cancellable startup** (P1, play). Preserve #151 imports and
   #201 finishing; prove timeout/cancellation stops late microphone capture.
2. **#206 — honest mutation outcomes** (P1, control). Typed outcomes and bounded
   readback; no false rollback claim, no live destructive check.
3. **#202 — portable scoped UI skills** (P2, workspace). Fully scoped: adapt
   pinned Impeccable prose, preserve Transcript, no downloader/new authority.
4. **#204 — contiguous controls/progress/results** (P2, play). Keep explanations
   out of the working region; preserve server-rendered slots and export recovery.
5. **#205 — truthful unavailable state** (P2, play). Probe failure does not prove
   shutdown; bound best-effort attempt reporting without blocking recovery.

Take fewer if large. These are ready, but recheck current comments/owned paths
before claiming. Prefer consecutive #204/#205 edits and no unrelated shared
vendor changes. #151/#173/#182 are now review work, not unfinished implementation
to repeat. No owner answer is needed.

Safe alternate if play/control paths are occupied: #202, then #208 (Quickstart),
#209 (docs navigation), #210 (pricing). #211 specifies the routine acceptance
pass and is blocked on #202; do not close #180 while its substantive #208 gap
remains. Explicit live/brand/legal/physical-device criteria remain distinct.
#212/#213 are offline discovery tasks, not storage or API implementation.

## Pending owner question

No owner input needed for the next session. The routine UI acceptance question
was answered during the audit and recorded in DECISIONS. Do not ask it again.

## Live holds

- **The 2026-09-22 "delegate routine UI acceptance" decision is uncommitted in
  `dicon_serve/docs/DECISIONS.md`**, written by the parallel audit session. Do
  not discard or overwrite it; commit it as the owner's when next in
  `dicon_serve` after confirming it is complete. The owner answer is explicit
  authorization now; committing the record is
  not an additional approval gate. This audit session must leave planning edits
  uncommitted under its no-commit/no-push boundary.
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
  issues, baselines at today's SHAs. #202 fully scopes the invited design-skills
  work; no further owner choice is required.
- #87 remains P0/blocked on deployed worker verification before narrower issuer
  entitlements. Do not create serving work or change its scope from this roadmap.
- #107 remains held by the owner. Production schema is level with the code at
  `0014`, but storage is not enabled and `store_content` still refuses it.
  #172, #108, #132 and #143's dashboard half wait on the same thing.
- #201 remains in review at play `f02dbfd` until a Finish flow is run against a
  running fleet; #142's long-session screenshot and #189's finished-session
  hand-off wait for the same. Do not start the fleet solely for them. #196
  remains research-only.
- Routine visual review items still open: #179/#177, #113/#114, #127/#133/#140,
  #153/#181/#121/#122/#180, #167/#193, #125 (report-only CSP residual) / #160
  (deploy-visibility spot-check) / #162, #143/#158. #211 specifies their review;
  #180 also needs #208, and reserved live criteria remain open.
- #116, #117, #137, #138, #155, #157, #159, #191 are closed. The waitlist table
  holds the one throwaway live-check row from #155, for the owner to export or
  remove when access opens. #118 remains the prerequisite for the playground's
  waitlist link to reach the page at all.

## Product audit deliverables and verification

[Audit](PRODUCT_AUDIT_2026-09-22.md), [roadmap](PRODUCT_ROADMAP.md), and
[specification/evidence snapshots](planning/2026-09-22/README.md) are local
planning changes for review. GitHub #202–#213 contains the complete synchronized
specifications; all twelve remote bodies were compared with their snapshots.
#211 is blocked on #202; all other new issues are ready implementation or explicitly
bounded discovery. Five existing issues received reconciliation comments
(#180/#109/#87/#151/#183); none was closed or taken over by the audit.

The audit's final workspace test run: 32 passed in 1.19s. Core governance
checks passed 17 tests in 1.00s and text hygiene passed for the decision edit. Its doctor with GitHub
probing reported OVERALL:ok, all repository doctors/CI passing, core dirty only
for the owner decision, and next issues open. No new check receipt was written.
The concurrent implementation session's measurements above remain its evidence;
this audit did not claim its code changes or commits.

The audit preserved 30 inspected screenshots (public pages, intercepted playground
fixtures and the old local status baseline), not live OAuth/inference/storage
proof. #182 subsequently landed at 0fba1fe; do not treat its old screenshots as
review of the new implementation. Its current issue carries the new evidence.

No product implementation, deployment, migration, storage/API activation,
commit or push was performed by the audit. Skills are a specified future task,
not installed during this planning session. The historical pre-audit handoff and
the concurrent implementation handoff are preserved under the evidence directory.

The concurrent implementation session committed its workspace handoff as 46b49f9
while this audit was finishing. Preserve that history. The remaining audit edits
are visible in git status; this audit did not run commit or push. Its final doctor
rechecked next issues 203/206/202/204/205 and reported OVERALL:ok.
