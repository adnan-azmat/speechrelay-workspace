# Handoff

Last updated: **2026-09-22** (fifth session)

## Maintenance contract

Every session must leave this file true. Every session rewrites this file from
measurements made at the named SHAs. It keeps the next tasks, the measured
baseline, pending owner questions and live holds; owner decisions belong in
`dicon_serve/docs/DECISIONS.md`, standing rules in `docs/STANDING.md`, and
lessons in `docs/LESSONS.md`.

## Baseline — measured 2026-09-22 (fifth session)

- `dicon_serve` `eb29c64` — unchanged this session. The core doctor reports the
  governance tests and text hygiene passing at `eb29c64`; clean; CI green.
- `speechrelay-www` `1ca0fa9` — #167 and #193. 226 tests in 25 files; the full
  check set, `doctor` and `text-hygiene` pass; `check-bundle` reports `/` at
  172.8 kB, `/waitlist` at 174.4 kB and the legal and pricing routes at 172.6 kB
  gzipped, all against the 180 kB budget. Receipt written at `1ca0fa9`. All
  deployed; live checks below. CI and the Dependency audit are green.
- `speechrelay-docs` `619fb8a` — #167 and #193. 170 tests in 24 files; the full
  check set passes; `check-bundle` reports the route pages between 172.9 kB and
  174 kB gzipped against 180 kB. Receipt at `619fb8a`. Deployed. CI and the
  Dependency audit are green.
- `speechrelay-play` `e385a5d` — #167 and #193. 231 tests in 21 files and 43
  Chromium e2e tests; the full check set passes; `check-bundle` reports `/` at
  185.8 kB gzipped against 200 kB (the error boundary added about 4.5 kB).
  Receipt at `e385a5d`. Deployed. CI and the Dependency audit are green.
- `speechrelay-control` `8f093a7` — #167 and #193. 378 tests in 47 files;
  `format:check`, `lint`, `typecheck`, `text-hygiene`, `doctor` and build with
  the placeholder `DATABASE_URL` pass; `check-bundle` reports no prerendered
  page routes to check (the dashboard pages are dynamic); receipt written at
  `8f093a7`. Deployed. CI and the Dependency audit are green.
- `speechrelay-status` `55abbb1` — #193's pin and viewport only. 87 tests in 10
  files; the full check set passes; receipt at `55abbb1`. Not deployed. CI and
  the Dependency audit are green.
- Workspace: 32 passed with
  `/home3/adnan/conda-envs/dicon-cpu/bin/python -m pytest tests -q`.
  `workspace_doctor.py --probe-github` reports all six repositories clean,
  their doctors green and CI success on every default branch.

## This session

**#167 and #193 are implemented, pushed to all five front ends, deployed,
verified live and left `status:review` for the owner's look.**

- **#167, shared design system (www first, one re-pin per consumer).**
  `--duration-fast`, `--duration-base` and `--ease-standard` are tokens; a
  prose link takes ink on hover; the shared controls transition their edge and
  surface, and `.button` now sets `font: inherit` so a real `<button>` can use
  it. One `@media (prefers-reduced-motion: reduce)` guard in `base.css`
  collapses every animation and transition product-wide. Branded
  `not-found.tsx` and `error.tsx` landed on the four deployed sites, plus
  `dashboard/loading.tsx` and `dashboard/error.tsx` in control. www `8889b95`
  (design system) and `1ca0fa9` (route states and viewport).
- **#193.** Each layout emits `theme-color` and `color-scheme` from its mode's
  `--color-bg` (paper `#f4f2ec`, ink `#1a1a18`), pinned by a per-repo test that
  parses `tokens.css`. The shared `base.css` gained a `forced-colors: active`
  block (edges and focus ring) and a print block (white sheet, chrome hidden,
  external addresses printed) that serves the docs and legal pages.
- **Reality vs the issues' evidence.** #152, #179 and #195 had already defined
  the control states and removed the underline-on-filled-button; #138 had
  replaced the dashboard's three bare throws and #159 its serial query chain.
  The remaining gap is what landed. Recorded in `docs/STANDING.md` so it is not
  rebuilt from issue text.
- **Verification.** Per repo: `format:check`, `lint`, `typecheck`, `test`,
  `build`, `doctor`, `text-hygiene`, `check-bundle`, and `pnpm test:e2e` in
  play (43 passed); `vendor-pin.mjs check --supplier ../speechrelay-www` is
  `ok` in all four consumers. Live Chromium at 375, 768 and 1440: `/nope`
  returns a real 404 with the branded heading and no stock copy on all four
  domains, no horizontal overflow; `theme-color` and `color-scheme` match the
  mode on all four origins; reduced motion leaves zero running animations and
  collapses every duration to 0.01ms; www's primary control changes its edge on
  hover with no underline; the first Tab draws a solid 3px focus ring; forced
  colours keep the ring and the borders; print hides the chrome, whitens the
  sheet and prints the docs external link's address. A forced boundary was
  exercised in a local control dev build and rendered inside the chrome.
  **Not verified live:** the throttled dashboard load and disabled control
  states, which need a signed-in session.
- **#137 closed.** The first scheduled Dependency audit runs fired on
  2026-09-21 in all five repositories and succeeded; that was the recorded open
  condition, and the unobservable Dependabot-PR half was accepted earlier.
- **Receipts** written at `1ca0fa9`, `619fb8a`, `e385a5d`, `8f093a7` and
  `55abbb1`; CI and the Dependency audit are green on all five.
- **Lesson recorded.** A throwaway error-boundary probe taught that an
  `_`-prefixed folder is not a Next route and that `.next/dev/types` breaks
  `tsc` after the probe is deleted; `docs/LESSONS.md` now says to clear `.next`
  before writing the receipt.

## Next session

**#151, then #173, then #182** (all `status:ready`, independent repositories, no
shared-file serialization and no owner action).

1. **#151 — shrink the playground's client island** (P2, play, the largest of
   the three). Split `page.tsx`/`playground.tsx` so the eyebrow, `h1`, intro
   and `SpeakerLimitNotice` are server-rendered, and load `StreamSession` and
   `PcmResampler` through a dynamic `import()` triggered by capture. Target:
   the `/` route chunk below 10 kB raw from 18.2 kB, with `pnpm test:e2e`
   unchanged. #119 and #120, which the issue asked to coordinate with, are
   closed.
2. **#173 — keep key actions in the key inventory row** (P3, control). Row-local
   revoke actions at 375px, following #157's pending/confirmation/token
   behaviour, which is closed.
3. **#182 — make the status scaffold impossible to mistake for live status**
   (P3, status). "Not monitored yet" instead of "Operational", an explicit
   unconfigured incident area, and a test that fails an all-operational render
   without a data source. Status stays undeployed.

If #151 runs long, finish it rather than starting another; there is no
half-done work to pick up.

## Pending owner question

None for the next session. All three tasks name no owner action and this
session asked no question.

## Live holds

- #167 is deployed at www `1ca0fa9`, docs `619fb8a`, play `e385a5d` and control
  `8f093a7` and `status:review`. The owner's look at a 404 on each domain and at
  the error copy is the open item; the throttled dashboard load and the
  disabled states wait for a signed-in session (#107) and were not verified
  live.
- #193 is deployed at www `1ca0fa9`, docs `619fb8a`, play `e385a5d`, control
  `8f093a7` and status `55abbb1` and `status:review`. Printing a docs page and a
  legal page, and the address-bar colour on a phone, are the owner's items.
- #189 is deployed at play `e385a5d` and control `8f093a7` and
  `status:review`. The owner confirmed the control next-step line live on
  2026-09-22; the finished-session hand-off waits for the next time the fleet
  is up (do not start the fleet just for it).
- #107 remains held by the owner. Production schema is level with the code at
  `0014`, but storage is not enabled and `store_content` still refuses it.
  #143's dashboard half and #172's, #108's and #132's review items wait on the
  same thing.
- #172, #108 and #132 are implemented and pushed at control `8f093a7` and
  remain in review until storage is live enough to produce a stored session.
- #116, #117, #138, #157, #191, #159, #155 and #137 are closed.
- #201 remains in review at play `e385a5d` until a Finish flow is run against a
  running fleet; do not start the fleet solely for that check. #196 remains
  research-only.
- #179 and #177 are deployed at www `1ca0fa9` (the chrome is unchanged since
  the review copy), control `8f093a7`, play `e385a5d`, docs `619fb8a` and
  status `55abbb1` and `status:review`; the owner's look at the grouped header,
  the Menu disclosure and the footers at the three widths is the open review
  item.
- #174, #176 and #188 are deployed at play `e385a5d` and `status:review`; the
  owner's look at the checking states, the live strip and the no-speech result
  on the running playground is the open review item. #201's unconfirmed ending
  and #187's unsaved notice were exercised in the same suite and are unchanged.
- #113 and #114 are deployed at www `1ca0fa9` and control `8f093a7` and
  `status:review`: the owner's look at the type and column changes is the open
  review item. #114's control sign-in panel is centred by design (#163) and is
  the one place the wordmark-edge ruler does not land on the h1; the container
  edges do align there.
- #127, #133 and #140 are deployed at docs `619fb8a` and `status:review`; they
  close after the owner eyeballs `/streaming`, `/quickstart`, `/errors` and
  `/limits`.
- #142 and #148 are deployed at play `e385a5d` and `status:review`; #142's
  trimmed-text notice still needs a screenshot in a real long session at 375,
  768 and 1440px.
- #125, #160 and #162 are deployed at www `1ca0fa9`, docs `619fb8a`, play
  `e385a5d` and control `8f093a7` and `status:review`; #125's report-only CSP
  residual and #160's deploy-visibility spot-check are the open review items.
- #153, #181, #121, #122 and #180 are deployed at docs `619fb8a` and
  `status:review`; #121 wants a look at the grouped nav and the current-page
  marker, and #122/#180 a look at `/streaming` and `/quickstart` with one copy
  press, at the three widths.
- #143 and #158 are deployed at docs `619fb8a` and control `8f093a7` and
  `status:review`; #158 wants a read of `/endpoints`, and #143's dashboard half
  the same keyboard pass in production once storage is live (#107).
- The waitlist table holds the one throwaway live-check row from #155, for the
  owner to export or remove when access opens. #118 remains the prerequisite
  for the playground's waitlist link to reach the page at all.
