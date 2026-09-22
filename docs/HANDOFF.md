# Handoff

Last updated: **2026-09-22** (fourth session)

## Maintenance contract

Every session must leave this file true. Every session rewrites this file from
measurements made at the named SHAs. It keeps the next tasks, the measured
baseline, pending owner questions and live holds; owner decisions belong in
`dicon_serve/docs/DECISIONS.md`, standing rules in `docs/STANDING.md`, and
lessons in `docs/LESSONS.md`.

## Baseline — measured 2026-09-22 (fourth session)

- `dicon_serve` `eb29c64` — unchanged this session. The core doctor reports the
  governance tests and text hygiene passing at `eb29c64`; clean; CI green.
- `speechrelay-www` `56b8ec2` — #116, #117 and the trap line they earned.
  217 tests in 22 files; the full check set, `doctor` and `text-hygiene` pass;
  `check-bundle` reports `/` at 172 kB, `/waitlist` at 173.6 kB and the legal
  and pricing routes at 171.7 kB gzipped, all against the 180 kB budget.
  Receipts written at `2443de0`, `7beeab4` and `56b8ec2`. All deployed; live
  falsifications run. CI and the Dependency audit are green on all three
  SHAs.
- `speechrelay-control` `132e31f` — unchanged this session. 371 tests in 44
  files; `format:check`, `lint`, `typecheck`, `text-hygiene` (11 files,
  0 violations) and build with the placeholder `DATABASE_URL` pass;
  `check-bundle` reports no prerendered page routes to check (the dashboard
  pages are dynamic); receipt written at `132e31f`. Deployed: the production
  deployment `speechrelay-1z0huxfg4` is Ready and aliased to
  `app.speechrelay.online`. CI and the Dependency audit are green on `132e31f`.
- `speechrelay-play` `81ebd2c` — unchanged this session. 227 tests in 19 files
  and 43 Chromium e2e tests; `format:check`, `lint`, `typecheck`,
  `text-hygiene` (4 files, 0 violations), build and `check-bundle` (181.3 kB /
  200 kB budget) pass; receipt written at `81ebd2c`. Deployed: production's
  page chunk carries the new copy. CI and the Dependency audit are green on
  `81ebd2c`.
- `speechrelay-docs` `fd83de4` — unchanged this session; receipt at `fd83de4`.
  166 tests in 22 files, build; deployed. CI green.
- `speechrelay-status` `57aa7f1` — unchanged this session; receipt at
  `57aa7f1`. 85 tests in 9 files, build; not deployed. CI green.
- Workspace: 32 passed with
  `/home3/adnan/conda-envs/dicon-cpu/bin/python -m pytest tests -q`.
  `workspace_doctor.py --probe-github` reports all six repositories clean,
  their doctors green and CI success on every default branch.

## This session

**#116 and #117 are implemented, pushed, deployed, verified live and closed.**

- **#116.** `PRICING.blocks` carries a `kind` (`availability`, `price`,
  `definition`, `caveat`) and a `region`, and `/pricing` renders three headed
  regions — Available now, Planned, Not open yet — with each kind its own
  treatment. The planned price is the page's anchor: the only element at a
  heading size, in the serif, bounded by rules, with "Prices may change."
  directly underneath; definitions take a rule and an indent. No wording or
  number changed, and `src/design/` was not touched. www `2443de0`.
- **#117.** One renderer, `speechrelay-www/src/components/legal-document.tsx`,
  replaced the three copy-pasted `LegalPage` bodies. Every heading gets an id
  derived from its text, each document carries a contents list, the effective
  date is typed `date` and set apart from the prose, and each document links to
  the other two. The `legal.ts` prose is untouched. www `7beeab4`.
- **Verification.** 217 tests in 22 files; `format:check`, `lint`, `typecheck`,
  `build`, `doctor` and `text-hygiene` pass; `check-bundle` unchanged within
  budget. Live after each deploy: `/pricing` at 375, 768 and 1440 has distinct
  price and caveat treatments and no horizontal overflow; every legal contents
  link resolves with the heading focused about 16px off the top edge; the
  keyboard focus ring is visible. The rendered legal prose before and after the
  deploy is identical, and a paragraph-dropping mutation failed the new
  full-text test and was reverted.
- **Trap recorded.** www `56b8ec2` adds the `no-redeclare` component/type name
  collision to `speechrelay-www/AGENTS.md`; no product change.
- **Receipts** at `2443de0`, `7beeab4` and `56b8ec2`; CI and the Dependency
  audit are green on all three.

## Next session

**#167 and #193** (one design-system cycle with a single consumer re-pin; no
owner action). Land both www-side `src/design/` changes before updating any
consumer, then re-pin each of the four consumers once with
`node scripts/vendor-pin.mjs update --supplier ../speechrelay-www`.

1. **#167 — interaction states, restrained motion, real loading and error
   pages** (P2, cross-repo). Duration and easing tokens plus one global
   `prefers-reduced-motion` guard in the shared design system; branded
   `not-found.tsx` and `error.tsx` on all four deployed sites, plus
   `dashboard/loading.tsx` and `dashboard/error.tsx` in `speechrelay-control`
   so the three bare throws there land somewhere designed. Loading placeholders
   match the layout they replace and nothing entrance-animates. Verification
   adds `pnpm test:e2e` in `speechrelay-play` and a browser pass at 375, 768 and
   1440 with reduced motion on and off.
2. **#193 — dark mode as an explicit browser contract** (P3, www; docs for
   print). `theme-color` on every origin, `color-scheme` on `html`, a
   `forced-colors: active` block, and a print stylesheet for the docs and legal
   pages.

#167 is large. If it does not finish in one session, keep what is complete and
correct, leave the issue `status:in-progress` with the remaining acceptance
written on it, and do not re-pin consumers until both design changes are final.

Ready alternates, in order: #151 (shrink the playground's client island), #173
(key actions in the inventory row), #182 (the status scaffold).

## Pending owner question

None for the next session. Both tickets name no owner action and this session
asked no question.

## Live holds

- #189 is deployed at play `81ebd2c` and control `132e31f` and
  `status:review`. The owner confirmed the control next-step line live on
  2026-09-22; the finished-session hand-off waits for the next time the fleet
  is up (do not start the fleet just for it).
- #107 remains held by the owner. Production schema is level with the code at
  `0014`, but storage is not enabled and `store_content` still refuses it.
  #143's dashboard half and #172's, #108's and #132's review items wait on the
  same thing.
- #172, #108 and #132 are implemented and pushed and remain in review until
  storage is live enough to produce a stored session.
- #116, #117, #138, #157, #191, #159 and #155 are closed.
- #201 remains in review until a Finish flow is run against a running fleet; do
  not start the fleet solely for that check. #196 remains research-only.
- #137 remains open until the first scheduled Dependency audit run appears; the
  audits run on every push and are green on every new SHA this session.
- #179 and #177 are deployed at www `56b8ec2` (the chrome is unchanged since the
  review copy), control `ad25c61`, play `e26484f`, docs `fd83de4` and status
  `57aa7f1` and `status:review`; the owner's look at the grouped header, the
  Menu disclosure and the footers at the three widths is the open review item.
- #174, #176 and #188 are deployed at play `fba9188`/`e26484f` and
  `status:review`; the owner's look at the checking states, the live strip and
  the no-speech result on the running playground is the open review item.
  #201's unconfirmed ending and #187's unsaved notice were exercised in the
  same suite and are unchanged.
- #113 and #114 are deployed and `status:review`: the owner's look at the type
  and column changes is the open review item. #114's control sign-in panel is
  centred by design (#163) and is the one place the wordmark-edge ruler does not
  land on the h1; the container edges do align there.
- #127, #133 and #140 are deployed and `status:review`; they close after the
  owner eyeballs `/streaming`, `/quickstart`, `/errors` and `/limits`.
- #142 and #148 are deployed at play `e26484f` and `status:review`; #142's
  trimmed-text notice still needs a screenshot in a real long session at 375,
  768 and 1440px.
- #125, #160 and #162 are deployed at www `56b8ec2`, docs `fd83de4`, play
  `e26484f` and control `ad25c61` and `status:review`; #125's report-only CSP
  residual and #160's deploy-visibility spot-check are the open review items.
- #153, #181, #121, #122 and #180 are deployed at docs `fd83de4` and
  `status:review`; #121 wants a look at the grouped nav and the current-page
  marker, and #122/#180 a look at `/streaming` and `/quickstart` with one copy
  press, at the three widths.
- #143 and #158 are deployed at docs `fd83de4` and control `ad25c61` and
  `status:review`; #158 wants a read of `/endpoints`, and #143's dashboard half
  the same keyboard pass in production once storage is live (#107).
- The waitlist table holds the one throwaway live-check row from #155, for the
  owner to export or remove when access opens. #118 remains the prerequisite
  for the playground's waitlist link to reach the page at all.
