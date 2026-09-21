# Handoff

Last updated: **2026-09-21**

## Maintenance contract

Every session must leave this file true. Every session rewrites this file from measurements made at the named SHAs. It
keeps the next tasks, the measured baseline, pending owner questions and live
holds; owner decisions belong in `dicon_serve/docs/DECISIONS.md`, standing rules
in `docs/STANDING.md`, and lessons in `docs/LESSONS.md`.

## Baseline — measured 2026-09-21

- `dicon_serve` `3d495b4` — unchanged this session.
- `speechrelay-www` `cc62ac5` — unchanged this session.
- `speechrelay-control` `cfc9ad4` — unchanged this session.
- `speechrelay-play` `e9615e2` — unchanged this session.
- `speechrelay-docs` `e9e09c6` — one commit this session (#122, #180). 155 tests
  in 20 files pass; all five receipt checks pass at `e9e09c6`; CI and the
  Dependency audit are green. Deployed: `docs.speechrelay.online` serves the
  contents nav and heading anchors on `/streaming`, a pager on every page (`/`
  next only, `/retention` prev only) and the Quickstart client example.
  `pnpm check-bundle` reports 168.6 kB gzipped on the largest route against the
  180 kB budget.
- `speechrelay-status` `7040400` — unchanged this session. 84 passed (9 files);
  all five receipt checks pass.
- Workspace: 32 passed at this handoff with
  `/home3/adnan/conda-envs/dicon-cpu/bin/python -m pytest tests -q`.
  `workspace_doctor.py --probe-github` reports all six repositories clean, their
  doctors green and CI success on their default branches.

## This session

**#122 and #180 are implemented, pushed, deployed and `status:review`** in
`speechrelay-docs` as one commit, `e9e09c6`, because the handoff asked for the
code-block copy control to land once. Every `h2` now carries an anchor to its
own id and `tabindex="-1"`, so the fragment moves focus to the heading; pages
with more than four headings get an "On this page" nav; every page ends with
previous/next from `NAV_ITEMS` with the ends omitted; a section boundary is a
rule plus a full step of space; code blocks have a language label, a
keyboard-focusable scroll area and one copy control whose result is announced
and whose failure still leaves the code selectable. Quickstart gained the
playground/waitlist availability sentence and a complete browser client example
built only from fields `API.md` names — `transcript.final` has no named field
there, so the example treats the whole event as the speaker's finished turn.

- **Falsifications, run before the commit.** Removing the heading anchor, moving
  the contents threshold to 5, giving the first page a dangling previous,
  returning success when the clipboard is missing, relabelling the Quickstart
  example and duplicating a home topic-map entry each failed its guard and was
  reverted.
- **Browser evidence.** Production build on a local server at 375, 768 and
  1440px on `/`, `/quickstart`, `/streaming` and `/errors`: no page-level
  horizontal scroll; code blocks scroll inside the block; contents entries and
  heading anchors take a 3px accent ring; a contents entry sets the fragment,
  scrolls its heading to the top and moves focus to it; ArrowRight scrolls a
  focused block; Copy writes the block's text and reports "Copied"; the console
  is clean on all four routes. The first pass caught a real defect: wrapping the
  `pre` in a figure made the figure the grid item, whose automatic minimum size
  widened the page to 1030px at 375 — `min-width: 0` on the wrapper fixed it
  (LESSONS).
- **Receipt.** `.speechrelay/state/evidence/e9e09c6….json` in
  `speechrelay-docs`.

## Next session

The docs accessibility and accuracy pair, both in `speechrelay-docs`:

1. **#143 — scroll containers reachable from the keyboard.** The docs half
   landed partially in `e9e09c6` and is deployed: every code block has
   `tabindex="0"` and an `aria-label`. What remains: a block that does not
   overflow must not be a tab stop, so measure `scrollWidth > clientWidth` in
   the existing `CodeBlock` client component (watch resize) and set `tabIndex`
   only when it overflows; give the focusable container `role="region"` with its
   name; then the dashboard half, `.tableScroll` in `speechrelay-control`. The
   dashboard half needs a signed-in account with a stored session, which storage
   still cannot produce (#107); if none exists, verify the docs half and say
   plainly the dashboard half was not observed.
2. **#158 — document `/health`, `/ready`, `/metrics` and `/v1/metadata`.**
   Content-only: a new content module, nav entry, route and the home page's
   endpoint list. `ApplicationHealthState` is omitted or labelled not shipped,
   and the deliberate absence of `/openapi.json`, `/docs` and `/redoc` is
   stated.

#144 (correct the quota prose in Limits and Pricing, and add the attach
exemption sentence to `API.md`) is the candidate after the pair.

## Pending owner question

None. No owner input needed for the next session.

## Live holds

- #107 remains held by the owner. Production schema is level with code, but
  storage is not enabled and `store_content` still refuses it. #143's dashboard
  half and #172's, #108's and #132's review items wait on the same thing.
- #172, #108 and #132 are implemented and pushed and remain in review until
  storage is live enough to produce a stored session; #172's full detail view,
  #108's history states, and #132's session-delete and playground-start legs
  each need one.
- #157 is closed. Its issuance-path accessibility pass (one-time token
  announcement, double-issue guard) is a residual to run when API access opens
  under #190.
- #191 and #159 are closed after local, CI, live and browser verification.
- #201 remains in review until a Finish flow is run against a running fleet; do
  not start the fleet solely for that check. #196 remains research-only.
- #137 remains open until the first scheduled Dependency audit run appears; the
  audits run on every push and are green on every SHA in this session.
- #127, #133 and #140 are deployed and `status:review`; they close after the
  owner eyeballs `/streaming`, `/quickstart`, `/errors` and `/limits`.
- #142 and #148 are deployed at play `e9615e2` and `status:review`; #142's
  trimmed-text notice still needs a screenshot in a real long session at 375,
  768 and 1440px.
- #125, #160 and #162 are deployed at www `cc62ac5`, docs `e9e09c6`, play
  `e9615e2`, control `cfc9ad4` and `status:review`; #125's report-only CSP
  residual and #160's deploy-visibility spot-check are the open review items.
- #153, #181, #121, #122 and #180 are deployed at docs `e9e09c6` and
  `status:review`; #121 wants a look at the grouped nav and the current-page
  marker, and #122/#180 a look at `/streaming` and `/quickstart` with one copy
  press, at the three widths.
