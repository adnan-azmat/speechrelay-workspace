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
- `speechrelay-control` `17622ad` — one commit this session (#143). 358 tests in
  42 files pass; all five receipt checks pass at `17622ad`; CI and the
  Dependency audit are green. Deployed to `speechrelay-app`; the changed tables
  are behind auth and do not render while storage is off (#107).
- `speechrelay-play` `e9615e2` — unchanged this session.
- `speechrelay-docs` `9badf11` — two commits this session (#143, #158). 160
  tests in 20 files pass; all five receipt checks pass at `9badf11`; CI and the
  Dependency audit are green. Deployed: `docs.speechrelay.online/endpoints`
  serves the new page (200). `pnpm check-bundle` reports 168.8 kB gzipped on the
  largest route against the 180 kB budget.
- `speechrelay-status` `7040400` — unchanged this session. 84 passed (9 files);
  all five receipt checks pass.
- Workspace: 32 passed at this handoff with
  `/home3/adnan/conda-envs/dicon-cpu/bin/python -m pytest tests -q`.
  `workspace_doctor.py --probe-github` reports all six repositories clean, their
  doctors green and CI success on their default branches.

## This session

**#143 and #158 are implemented, pushed and deployed.**

- **#143 docs half** (`speechrelay-docs` `c5bb6db`, deployed). `CodeBlock` now
  measures its own overflow on mount, on resize and after font load, and only
  then gives the `<pre>` `tabindex="0"`, `role="region"` and the language name;
  a block that fits adds no tab stop. Browser evidence at 375, 768 and 1440px on
  `/streaming`, `/errors` and `/endpoints`: every block's attributes matched its
  measured overflow, the short `{"status":"ok"}` block on `/endpoints` stayed
  out of the tab order, ArrowRight scrolled a focused block 0 → 40px under a 3px
  accent ring, no page-level horizontal scroll, console clean. Removing the
  conditional `tabIndex` failed two tests.
- **#143 control half** (`speechrelay-control` `17622ad`, deployed but dormant).
  A new `ScrollRegion` gives `.tableScroll` the same behaviour and keeps a
  focused row action in view. Verified against a local Postgres and a seeded
  stored session at 375px: the session, key and usage tables took
  `tabindex="0"` + `role="region"` with names, ArrowRight scrolled them 40, 40
  and 25px, and tabbing from Show transcript to Delete session kept every
  control inside the visible box (scrollLeft 0 → 185). At 768 and 1440px the
  session table fits and takes no tab stop. `.shell > * { min-width: 0 }` was
  also needed: a grid item's automatic minimum size let the 528px table widen
  the 343px page instead of scrolling. The keys and usage tables share
  `.tableScroll` and the same layout fix, so they take the component too — a
  wider change than the issue's owned paths, which named only the history panel.
  **The dashboard half was verified locally only**; production cannot show the
  table while storage is off (#107).
- **#158** (`speechrelay-docs` `9badf11`, deployed). `/endpoints` documents
  `/health`, `/ready`, `/metrics`, `/v1/metadata` and `/v1/admin/drain` with the
  auth asymmetry, `auth_configured`/`dicon_auth_configured` together, the
  drain's "do not expose" warning and the deliberate 404s for `/docs`,
  `/redoc`, `/openapi.json` and `/docs/oauth2-redirect`. `ApplicationHealthState`
  is omitted because `API.md` marks it not yet built; a parity assertion pins
  the omission so publishing it unqualified fails a test.
- **Falsifications.** The docs conditional `tabIndex` removal failed two tests;
  setting the dashboard region's `min-width` back to `auto` in the running page
  reproduced the page-level scroll; renaming the `dicon_auth_configured` gauge
  in the content module failed the parity test; stubbing `scrollIntoView` left
  Chromium's own focus scroll working, so the control half's focus guarantee is
  belt-and-braces there rather than the only mechanism.
- **Receipts.** `.speechrelay/state/evidence/9badf11….json` in
  `speechrelay-docs` and `17622ad….json` in `speechrelay-control`.

## Next session

The docs-accuracy pair, one small and one structural:

1. **#144 — correct the quota prose and record the attach exemption.** In
   `speechrelay-docs`, drop "checked when a session is admitted, not
   continuously" from `src/lib/content/limits.ts` and reword the softer form in
   `pricing.ts`: both describe the admission check plus the in-session
   `quota.warning` and the 1.25 grace cancellation. In `dicon_serve/docs/API.md`,
   add one sentence that attaching to `/v1/sessions/{session_id}/stream` is
   deliberately not quota-checked and why, matching the comment in `app.py`;
   the site may state the consequence only after API.md does. Extend
   `tests/protocol-parity.test.ts`.
2. **#156 — JSON-LD from published facts.** Organization and
   SoftwareApplication on the www home page, BreadcrumbList on every docs page
   generated from `NAV_ITEMS` (now ten children, including `/endpoints`; the
   issue text says nine). Every string must be greppable in the page's visible
   copy; no rating, review, offer, latency, accuracy or comparison property.
   The issue's falsifications are shell-checkable.

#144 is the explicit candidate the last handoff named; #156 shares its area
(site facts and metadata) and needs no owner input.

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
- #125, #160 and #162 are deployed at www `cc62ac5`, docs `9badf11`, play
  `e9615e2`, control `17622ad` and `status:review`; #125's report-only CSP
  residual and #160's deploy-visibility spot-check are the open review items.
- #153, #181, #121, #122 and #180 are deployed at docs `9badf11` and
  `status:review`; #121 wants a look at the grouped nav and the current-page
  marker, and #122/#180 a look at `/streaming` and `/quickstart` with one copy
  press, at the three widths.
- #143 and #158 are deployed at docs `9badf11` and control `17622ad` and
  `status:review`; #158 wants a read of `/endpoints`, and #143's dashboard half
  the same keyboard pass in production once storage is live (#107).
