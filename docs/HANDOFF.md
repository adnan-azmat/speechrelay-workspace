# Handoff

Last updated: **2026-09-22** (third session)

## Maintenance contract

Every session must leave this file true. Every session rewrites this file from
measurements made at the named SHAs. It keeps the next tasks, the measured
baseline, pending owner questions and live holds; owner decisions belong in
`dicon_serve/docs/DECISIONS.md`, standing rules in `docs/STANDING.md`, and
lessons in `docs/LESSONS.md`.

## Baseline — measured 2026-09-22 (third session)

- `dicon_serve` `caa226f` — the decisions entry for the account journey. Fast
  tier 784 passed / 13 skipped; governance tests 17 passed; receipt records
  governance and text hygiene pass at `caa226f`. CI green.
- `speechrelay-www` `2e89e87` — unchanged this session; receipt at `2e89e87`.
  209 tests in 22 files, the full check set and `check-bundle` (548.4 kB /
  167.9 kB first load against the 180 kB budget) as recorded last session.
  Deployed. CI green.
- `speechrelay-control` `132e31f` — #138 and #189. 371 tests in 44 files;
  `format:check`, `lint`, `typecheck`, `text-hygiene` (11 files, 0 violations)
  and build with the placeholder `DATABASE_URL` pass; `check-bundle` reports no
  prerendered page routes to check (the dashboard pages are dynamic); receipt
  written at `132e31f`. Deployed: the production deployment
  `speechrelay-1z0huxfg4` is Ready and aliased to `app.speechrelay.online`.
  CI and the Dependency audit are green on `132e31f`.
- `speechrelay-play` `81ebd2c` — #189. 227 tests in 19 files and 43 Chromium
  e2e tests; `format:check`, `lint`, `typecheck`, `text-hygiene` (4 files,
  0 violations), build and `check-bundle` (181.3 kB / 200 kB budget) pass;
  receipt written at `81ebd2c`. Deployed: production's page chunk carries the
  new copy. CI and the Dependency audit are green on `81ebd2c`.
- `speechrelay-docs` `fd83de4` — unchanged this session; receipt at `fd83de4`.
  166 tests in 22 files, build; deployed. CI green.
- `speechrelay-status` `57aa7f1` — unchanged this session; receipt at
  `57aa7f1`. 85 tests in 9 files, build; not deployed. CI green.
- Workspace: 32 passed with
  `/home3/adnan/conda-envs/dicon-cpu/bin/python -m pytest tests -q`.
  `workspace_doctor.py --probe-github` reports all six repositories clean,
  their doctors green and CI success on every default branch.

## This session

**#138 and #189 are implemented, pushed, deployed and `status:review`.**

- **#138.** The first authenticated view recovers instead of throwing.
  `/dashboard` and `/dashboard/usage` load through `ensureOrganizations`, which
  retries `provisionUser` once when the caller has no organization; a failure is
  logged through `describeError`, which now also drops the bound values Drizzle
  appends to a failed query, and the page renders `AccountNotReady` — what is
  missing, a `Try again` link and `contact@speechrelay.online`. The project and
  keys variants say "Reloading this page checks again" rather than promising a
  repair they cannot make. `provisionUser` locks the user row and returns when a
  membership exists, so a parallel retry cannot create a second organization.
  The owner answered the naming question: a new account's organization is
  **Personal** (project stays "Default"); the email local part names only the
  slug. The overview's next step links the playground and the waitlist.
- **#189.** In play, a finished session says "Not saved. Download this
  transcript before you leave — it is the only copy." (the dashboard Sessions
  page's words) and an `Open dashboard` link follows the export buttons; no
  link claims a saved session history. In control, the overview's next step
  follows product state: **Open the playground** for every account, **Join the
  API waitlist** while API access is closed, and the docs Quickstart only once
  key issuance is enabled for the plan (not today).
- **Falsification and the browser.** With organization inserts blocked in a
  seeded Postgres, `/dashboard` and `/dashboard/usage` both served the readable
  state (no 500); dropping the block and reloading provisioned
  `Personal`/`Default` and rendered the dashboard. Browser pass at 375, 768 and
  1440px: no horizontal overflow anywhere, 14 tab stops with a 3px focus ring,
  0 animations under reduced motion, and the play hand-off link takes focus from
  the keyboard. Screenshots were looked at in both repositories.
- **One commit each repository.** Control `132e31f` (11 files), play `81ebd2c`
  (4 files), `dicon_serve` `caa226f` (the decisions entry). Production was
  checked for play (the served page chunk contains the new copy) and the
  control deployment is Ready and aliased; the authenticated control copy was
  not read live, because that needs a sign-in.

## Next session

**#116 and #117** (www only; both `status:ready`; no design-system change, no
owner action). They are the ready alternates the previous session named.

1. **#116 — the pricing page's structure** (P2, www). `PRICING.blocks` gains a
   kind discriminant; `/pricing` gets a page module and renders each kind
   distinctly, with the planned price as the anchor, "Planned" and "Prices may
   change." beside it, and what is free today separated from what is not open.
   No wording or numbers change; do not touch `src/design/`.
2. **#117 — navigable legal pages from one renderer** (P3, www). One shared
   legal renderer replaces the three copy-pasted `LegalPage` bodies, every
   heading gets a stable id, each document gets an in-page contents list, the
   effective date is set apart, and the three documents cross-link. **No legal
   wording may change**; `src/lib/legal.ts` prose is frozen and the test asserts
   the full text of each document.

Each ticket's Verification needs `pnpm format:check`, `pnpm lint`,
`pnpm typecheck`, `pnpm test`, `pnpm build`, `pnpm doctor` and
`pnpm text-hygiene` in www, plus browser review at the widths the ticket names
(375/768/1440 for pricing, 375/1440 plus a keyboard pass for legal), and a
receipt at the pushed SHA. They share the footer's legal links, so run them as
one session and land them in the order #116 then #117.

Ready alternates, in order: #167 + #193 (interaction states, loading and error
pages, theme-color, forced colours and print; one design-system cycle with a
single re-pin), then #151 (shrink the playground's client island), #173 (key
actions in the inventory row) and #182 (the status scaffold).

## Pending owner question

None for the next session. This session asked one question — what a new
account's first organization should be named — and the owner chose "Personal";
it is recorded in `dicon_serve/docs/DECISIONS.md` and implemented.

## Live holds

- #138 is deployed at control `132e31f` and `status:review`. The owner's pass
  on 2026-09-22 confirmed the sign-in page, a cancelled consent, the dashboard
  and the next-step line; the identity used already had an account, so its
  organization kept the old name. One sign-in with a never-used Google or
  GitHub identity (different email) remains to see **Personal** / **Default**,
  or the owner may waive it and close on the provisioning test; the issue then
  closes.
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
- #157, #191, #159 and #155 are closed.
- #201 remains in review until a Finish flow is run against a running fleet; do
  not start the fleet solely for that check. #196 remains research-only.
- #137 remains open until the first scheduled Dependency audit run appears; the
  audits run on every push and are green on every new SHA this session.
- #179 and #177 are deployed at www `2e89e87`, control `ad25c61`, play
  `e26484f`, docs `fd83de4` and status `57aa7f1` and `status:review`; the
  owner's look at the grouped header, the Menu disclosure and the footers at the
  three widths is the open review item. (Control's own SHA moved to `132e31f`
  this session; the chrome is unchanged.)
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
- #125, #160 and #162 are deployed at www `2e89e87`, docs `fd83de4`, play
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
