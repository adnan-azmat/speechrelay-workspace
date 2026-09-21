# Handoff

Last updated: **2026-09-22** (second session)

## Maintenance contract

Every session must leave this file true. Every session rewrites this file from
measurements made at the named SHAs. It keeps the next tasks, the measured
baseline, pending owner questions and live holds; owner decisions belong in
`dicon_serve/docs/DECISIONS.md`, standing rules in `docs/STANDING.md`, and
lessons in `docs/LESSONS.md`.

## Baseline — measured 2026-09-22 (second session)

- `dicon_serve` `4945fc5` — HEAD did not move this session. CI green.
- `speechrelay-www` `2e89e87` — the supplier change for #179/#177. 209 tests in
  22 files; `format:check`, `lint`, `typecheck`, `build`, `check-bundle`
  (548.4 kB / 167.9 kB first load against the 180 kB budget) and `text-hygiene`
  (8 files, 0 violations) pass; receipt written at `2e89e87`. Deployed:
  production serves the grouped header, the Menu disclosure and the canonical
  legal nav. CI green.
- `speechrelay-control` `ad25c61` — re-pin plus legal links. 362 tests in 42
  files; build with the placeholder `DATABASE_URL`; receipt; deployed at
  `app.speechrelay.online`. CI green.
- `speechrelay-play` `e26484f` — re-pin plus legal links. 226 tests in 19 files
  and 42 Chromium e2e tests; build; receipt; deployed. CI green.
- `speechrelay-docs` `fd83de4` — re-pin plus legal links. 166 tests in 22
  files; build; receipt; deployed. CI green.
- `speechrelay-status` `57aa7f1` — re-pin, legal links and a sign-in slot. 85
  tests in 9 files; build; receipt; not deployed. CI green.
- Workspace: 32 passed with
  `/home3/adnan/conda-envs/dicon-cpu/bin/python -m pytest tests -q`.
  `workspace_doctor.py --probe-github` reports all six repositories clean,
  their doctors green and CI success on every default branch.

## This session

**#179 and #177 are implemented, pushed, deployed and `status:review`.**

- **#179.** The shared header and footer link one product group — Product,
  Pricing, Playground, Docs — and access moved entirely into the account slot:
  Sign in, or the signed-in name, Dashboard and Sign out. Dashboard left the
  product group, Pricing joined it. At 48rem and below the same links fold
  behind one labelled `Menu` button (`aria-expanded`, `aria-controls`), a
  disclosure rather than a modal; Escape closes it from anywhere in the document
  and returns focus to the button, and nothing moves under
  `prefers-reduced-motion`. The panel is in the served HTML at every width, so
  the desktop header holds no state. #135's marker is unchanged; Pricing also
  takes `aria-current="page"` on `/pricing` while the marketing root stays
  `aria-current="true"`.
- **#177.** The shared `LEGAL_LINKS` carry Privacy Policy and Terms of Service
  on the canonical www host, and play, control, docs and status pass them to
  `SiteFooter`. No legal wording changed and no origin allowlist needed
  widening: docs' content-policy test already asserts the origin, and play's and
  status's render the page rather than the layout.
- **One supplier change, one re-pin cycle.** www `2e89e87`; `vendor-pin.mjs
  update --supplier ../speechrelay-www` once each in control, play, docs and
  status; `check --supplier` ok in all four. www's footer dropped its own
  Pricing link, which the surfaces nav now carries, so the page does not list it
  twice.
- **Checks and evidence.** All check numbers are in the baseline. Browser at
  375, 768 and 1440: Menu button 74x40 with a 3px/3px focus ring; Enter opens;
  Escape after tabbing out closes and returns focus; no transition under reduced
  motion; `document.scrollWidth` equals the viewport. Tabbing at 375 reaches
  both footer legal links on play, docs and control, each visible with a focus
  ring. Screenshots looked at in closed and open states.
- **One deploy each.** The pushes auto-deployed www, docs, play and control;
  production HTML was checked for the new nav and the legal links. Status is not
  deployed.

## Next session

**The account journey: #138 and #189.** The owner chose this group on
2026-09-22 and answered #138's verification question (`DECISIONS.md`, "The next
session takes the account journey").

1. **#138 — the control sign-in and first-run front door** (P2, control).
   `/` is currently "SpeechRelay Control" and a bare NextAuth page; the
   signed-out landing must say what an account is for, that it is free and that
   Google or GitHub is how the playground unlocks; the sign-in screen becomes a
   first-party page in the shared chrome listing only configured providers; an
   OAuth failure or cancellation returns a readable retry; and a first
   authenticated view with missing organization, project or keys renders a
   recoverable state instead of throwing. Owned paths and falsification are on
   the issue; `src/design/` is out of bounds. **Owner answer:** the owner will
   drive one fresh Google or GitHub sign-in at review time, the same pattern as
   #107; implement and verify offline first, then the owner's recorded pass
   closes it.
2. **#189 — the next step between playground and dashboard** (P2, play +
   control). Play: the account link reads "Open dashboard"; no "View sessions"
   until storage is live. Control: a next-step line on the dashboard overview —
   "Open the playground" for every account, "Join the API waitlist" while the
   API is closed, docs Quickstart only once keys are usable. No secret or
   session id in any cross-site URL.

Each ticket's Verification needs `pnpm format:check`, `pnpm lint`,
`pnpm typecheck`, `pnpm test`, `pnpm build`, `pnpm doctor` and, in play,
`pnpm test:e2e`. #189 is a cross-repo change, so run both repositories' checks
and write both receipts.

Ready alternates, in the order to take them if the owner redirects: #116 + #117
(www pricing structure and navigable legal pages; no design-system change), then
#167 + #193 (interaction states, loading and error pages, theme-color, forced
colours and print; one design-system cycle with a single re-pin).

## Pending owner question

None. The owner answered both questions at the end of this session: the next
group is #138 + #189, and the owner drives #138's fresh sign-in at review time.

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
- #179 and #177 are deployed at www `2e89e87`, control `ad25c61`, play
  `e26484f`, docs `fd83de4` and status `57aa7f1` and `status:review`; the
  owner's look at the grouped header, the Menu disclosure and the footers at the
  three widths is the open review item.
- #174, #176 and #188 are deployed at play `fba9188` and `status:review`; the
  owner's look at the checking states, the live strip and the no-speech result
  on the running playground is the open review item. #201's unconfirmed ending
  and #187's unsaved notice were exercised in the same suite and are unchanged.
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
