# Handoff

Last updated: **2026-09-22**

## Maintenance contract

Every session must leave this file true. Every session rewrites this file from
measurements made at the named SHAs. It keeps the next tasks, the measured
baseline, pending owner questions and live holds; owner decisions belong in
`dicon_serve/docs/DECISIONS.md`, standing rules in `docs/STANDING.md`, and
lessons in `docs/LESSONS.md`.

## Baseline — measured 2026-09-22

- `dicon_serve` `4945fc5` — HEAD did not move this session. CI green.
- `speechrelay-www` `66a3a77` — one commit this session (#113/#114, the type
  scale and the one page column). 203 tests in 22 files pass; all five receipt
  checks pass at `66a3a77`. Deployed: live at 1440px the wordmark and the page
  heading share a 380px left edge on `/`, `/pricing` and `/waitlist`; home h1
  is 48.83px / 700 / -0.02em, the display step is 36px at 375px, and no page
  scrolls horizontally at 375px.
- `speechrelay-control` `8b07d16` — one commit (the pin; the temporary
  `layout.module.css` is gone and the shared wide column is in use). 361 tests
  in 42 files pass; all five receipt checks pass at `8b07d16`. Deployed.
- `speechrelay-play` `bf02a31` — one commit (the pin; `globals.css` lost its
  `1100px` main width and its `clamp()` h1). 217 tests in 19 files and 38
  Chromium e2e tests pass; the receipt checks pass at `bf02a31`. Deployed.
- `speechrelay-docs` `60ffed9` — one commit (the pin). 165 tests in 22 files
  pass; all five receipt checks pass at `60ffed9`. Deployed.
- `speechrelay-status` `da55a06` — one commit (the pin). 84 tests in 9 files
  pass; the receipt checks pass at `da55a06`. Not deployed.
- Workspace: 32 passed with
  `/home3/adnan/conda-envs/dicon-cpu/bin/python -m pytest tests -q`.
  `workspace_doctor.py --probe-github` reports all six repositories clean,
  their doctors green and CI success on every default branch.

## This session

**#113 and #114 are implemented, pushed, deployed and `status:review`.**

- **#113.** `tokens.css` states one 1.25 progression above `--text-base`
  (20/25/31.25/39.06/48.83px) with a fluid `--text-display`, the 15px and 13px
  interface steps justified off-ratio, and weight/tracking/leading tokens that
  `base.css` consumes. A reference page keeps a document title one step down
  (`article h1`, 600) while a hero takes the display step (700, leading 1.05),
  so www, docs and the control sign-in page no longer share one h1 treatment.
  `speechrelay-play` `globals.css` dropped its hardcoded `clamp()` and raw
  margins.
- **#114.** One column token used by chrome and page alike: `--layout-page` is
  `var(--measure)` on paper surfaces and `var(--layout-wide)` (80rem) on the ink
  app surfaces; `--page-gutter` and `--section-gap` join it. `speechrelay-play`
  dropped its `1100px` main width and `speechrelay-control` dropped the
  temporary `layout.module.css` override (#123).
- **One pin update.** `speechrelay-www` `66a3a77` (the one supplier commit with
  both tickets and one rehash), then
  `vendor-pin.mjs update --supplier ../speechrelay-www` once in each of control,
  play, docs and status; a comment-wording fix was amended before anything was
  pushed and re-pinned once.
- **Falsifications.** `--text-2xl` back to `2.25rem` fails
  `tests/type-scale.test.ts`; the chrome rule back to `80rem` fails the new
  one-column test in `tests/site-chrome.test.tsx`; both mutations reverted. The
  design-system test failed on the unrehashed design files and passed after
  `vendor-pin.mjs rehash`. `grep` finds no raw `font-size` in `src/app/**` of
  the four front ends and no `1100px` in play's globals.
- **Evidence limit, stated.** On control the signed-out page is a deliberately
  centred sign-in panel (#163), so the shared container edge is at 80px while
  the panel's h1 sits at 545px. Left-aligning the panel is the per-page redesign
  #114 excludes; the container alignment is what changed. No assistive
  technology was run; this was a visual and CSS change.
- **Receipts.** `.speechrelay/state/evidence/66a3a77….json` (www),
  control's at `8b07d16`, play's at `bf02a31`, docs' at `60ffed9`, status' at
  `da55a06`. CI green on all five pushed SHAs.

## Next session

The playground's session states and their copy, in one repository and mostly one
file. All three touch `speechrelay-play/src/app/playground.tsx` plus
`src/lib/messages.ts` and `page.module.css`; land each ticket as its own commit,
and do not change `src/design/` — the pins just moved, and a shared-system
change means another re-pin cycle.

1. **#174 — say what the playground is checking before it says it is
   connecting** (P2, play). Distinguish checking access/fleet, waiting for mic
   permission, and connecting (only once the token request is under way). Keep
   #129's no-microphone-before-sign-in, #154's refusal cap and #119's focus
   moves pinned by their tests; the Start button stays disabled through the
   checks with a perceivable pending state.
2. **#176 — label live transcript exports, name the no-speech result, hide raw
   close codes** (P2, play). Copy/Download must say "so far" while streaming and
   "final" after; a completed no-speech session gets #164's silence wording;
   visitor-met close outcomes get plain-language recovery copy. #146's clear
   labelling and #161's announced result notes stay.
3. **#188 — a live-session strip: listening state and elapsed time** (P2, play).
   Above the transcript while streaming: text state, local `mm:ss` timer, the
   existing meter; freeze the duration into the result summary on Finish; move
   the observed delay behind "Session details". Load `frontend-design` on Claude
   Code (others read its `SKILL.md` and `DESIGN_PRINCIPLES.md`); screenshots at
   375, 768 and 1440px, keyboard focus and `prefers-reduced-motion`; no accuracy
   or latency claim.

Each ticket's Verification requires `pnpm test`, `pnpm lint`, `pnpm typecheck`,
`pnpm build`, `pnpm doctor` and `pnpm test:e2e` in `speechrelay-play`, and the
three overlap each other's tests and state.

## Pending owner question

None. No owner input needed for the next session.

## Live holds

- #107 remains held by the owner. Production schema is level with the code at
  `0014`, but storage is not enabled and `store_content` still refuses it.
  #143's dashboard half and #172's, #108's and #132's review items wait on the
  same thing.
- #172, #108 and #132 are implemented and pushed and remain in review until
  storage is live enough to produce a stored session.
- #157, #191, #159 and #155 are closed.
- #201 remains in review until a Finish flow is run against a running fleet; do
  not start the fleet solely for that check. #196 remains research-only.
- #137 remains open until the first scheduled Dependency audit run appears; the
  audits run on every push and are green on every new SHA this session.
- #113 and #114 are deployed and `status:review`: the owner's look at the type
  and column changes is the open review item. #114's control sign-in panel is
  centred by design (#163) and is the one place the wordmark-edge ruler does not
  land on the h1; the container edges do align there.
- #127, #133 and #140 are deployed and `status:review`; they close after the
  owner eyeballs `/streaming`, `/quickstart`, `/errors` and `/limits`.
- #142 and #148 are deployed at play `bf02a31` and `status:review`; #142's
  trimmed-text notice still needs a screenshot in a real long session at 375,
  768 and 1440px.
- #125, #160 and #162 are deployed at www `66a3a77`, docs `60ffed9`, play
  `bf02a31` and control `8b07d16` and `status:review`; #125's report-only CSP
  residual and #160's deploy-visibility spot-check are the open review items.
- #153, #181, #121, #122 and #180 are deployed at docs `60ffed9` and
  `status:review`; #121 wants a look at the grouped nav and the current-page
  marker, and #122/#180 a look at `/streaming` and `/quickstart` with one copy
  press, at the three widths.
- #143 and #158 are deployed at docs `60ffed9` and control `8b07d16` and
  `status:review`; #158 wants a read of `/endpoints`, and #143's dashboard half
  the same keyboard pass in production once storage is live (#107).
- The waitlist table holds the one throwaway live-check row from #155, for the
  owner to export or remove when access opens. #118 remains the prerequisite
  for the playground's waitlist link to reach the page at all.
