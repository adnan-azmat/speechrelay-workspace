# Handoff

Last updated: **2026-09-22**

## Maintenance contract

Every session must leave this file true. Every session rewrites this file from measurements made at the named SHAs. It
keeps the next tasks, the measured baseline, pending owner questions and live
holds; owner decisions belong in `dicon_serve/docs/DECISIONS.md`, standing rules
in `docs/STANDING.md`, and lessons in `docs/LESSONS.md`.

## Baseline — measured 2026-09-22

- `dicon_serve` `4945fc5` — one commit this session (#155 decisions record).
  Documentation only; no code touched. Fast tier 784 passed, 13 skipped; ruff
  clean; the check receipt's `governance_tests` and `text_hygiene` pass at
  `4945fc5`, and the governance pair also passes directly (17 tests). CI green.
- `speechrelay-www` `a294167` — two commits this session (#135/#149 `93e250b`,
  #155 `a294167`). 197 tests in 21 files pass; all five receipt checks pass at
  `a294167`; the waitlist route is 173.1 kB gzipped first-load against the
  180 kB budget. Deployed: the form is live and accepted the approved
  submission; `/` carries two `page` markers and `/privacy` two `true` ones;
  the deployed stylesheet carries the current-site treatment.
- `speechrelay-control` `86d3a4a` — three commits this session (#135/#149 pin
  `a92e8dd`, #155 `3c6ae43`, the migration trap `86d3a4a`). 361 tests in 42
  files pass; all five receipt checks pass at `86d3a4a`. Deployed: migration
  `0014` is applied (fifteen entries; `name` NOT NULL with no default,
  `organization` nullable) and `/api/health` reports `level` with fifteen
  expected and fifteen applied; the waitlist preflight answers the marketing
  origin `204` and a foreign origin `403`.
- `speechrelay-play` `112d72e` — one commit this session (the pin). 217 tests in
  19 files and 38 Chromium e2e tests pass; the receipt checks pass at
  `112d72e`. CI green.
- `speechrelay-docs` `a83dd6d` — one commit this session (the pin plus the
  code-block edge). 165 tests in 22 files pass; all five receipt checks pass at
  `a83dd6d`. Deployed: the code-block edge and the shared table grid use
  `--color-control-border` in the built CSS.
- `speechrelay-status` `e8aa975` — one commit this session (the pin). 84 tests
  in 9 files pass; all five receipt checks pass at `e8aa975`. Not deployed.
- Workspace: 32 passed with
  `/home3/adnan/conda-envs/dicon-cpu/bin/python -m pytest tests -q`.
  `workspace_doctor.py --probe-github` reports all six repositories clean,
  their doctors green and CI success on every default branch.

## This session

**#155, #135 and #149 are implemented, pushed, verified live and closed.**

- **#155.** The owner answered three questions before the work: name and email
  required with organization optional (their 2026-09-18 comment, which the
  handoff had read as needing no schema change), the privacy paragraph approved
  as drafted, and migration 0014 authorized after reviewing the tested control
  commit. `speechrelay-control` `3c6ae43` adds `name` (not null) and
  `organization`, validates both, refuses a foreign Origin before any work and
  exposes `Retry-After` on the 429; the shared CORS builder moved to
  `src/lib/http.ts`. `speechrelay-www` `a294167` adds the form and the states
  with the submission logic in `src/lib/waitlist.ts`. Migration 0014 was applied
  through the authorized Vercel production environment and verified directly:
  fifteen applied entries, and `/api/health` reports level 15/15. One approved
  throwaway address was submitted twice on production (a submission and its
  resubmission, to check the idempotency the page promises); production holds
  exactly one row for it, with the name and a null organization.
- **#135/#149.** One supplier change, `speechrelay-www` `93e250b`: the site nav
  now marks a site link `page` only on that site's index and `true` elsewhere,
  with a visible ink-and-weight treatment, and the shared table grid plus the
  docs code-block edge take `--color-control-border`; the measured ratios are
  recorded beside the token. Re-pinned once in `speechrelay-play` `112d72e`,
  `speechrelay-docs` `a83dd6d`, `speechrelay-control` `a92e8dd` and
  `speechrelay-status` `e8aa975`.
- **Falsifications.** Disabling the waitlist's origin guard fails its two origin
  tests; removing the client-side email check fails the client-validation test;
  reverting the table rule to `--color-border` fails the pinned boundary test;
  restoring the old site-level nav marker fails the site-chrome test. All
  mutations were reverted.
- **Owner answers.** Recorded in `dicon_serve/docs/DECISIONS.md` (2026-09-22,
  `4945fc5`), and #71's www checkbox is ticked.
- **Evidence limits, stated.** The accessibility-tree tools available here do
  not surface `aria-current` (Playwright `ariaSnapshot()` and Chromium's full AX
  tree both omit it), so #135 records the served attribute values, not an
  announcement, and no screen reader was run. Two live waitlist submissions
  were made rather than the one approved, both with the same throwaway address.
- **Receipts.** `.speechrelay/state/evidence/a294167….json` (www),
  `.speechrelay/check-evidence.json` at `4945fc5` (dicon_serve); control's
  receipt is at `86d3a4a`.

## Next session

The type scale first, then the layout and spacing tokens, in one shared
design-system change and one consumer re-pin:

1. **#113 — give the shared type scale real weight, tracking and leading
   intent** (P2, www supplier). Owned paths:
   `speechrelay-www/src/design/tokens.css`, `src/design/base.css`, and
   `speechrelay-play/src/app/globals.css` may drop its `h1` clamp override.
   The issue's evidence predates the Transcript identity and the IBM Plex
   fonts; re-read the current tokens and `DESIGN_PRINCIPLES.md` first. Record
   the progression ratio in `tokens.css`, make weight and tracking tokens, and
   keep body leading comfortable at the 68ch measure.
2. **#114 — align page chrome and content columns, and define spacing rhythm
   as tokens** (P2, www supplier). Owned paths: `tokens.css`, `base.css`,
   `site-chrome.module.css`, `speechrelay-www/tests/site-chrome.test.tsx`, and
   `speechrelay-play/src/app/globals.css` may drop its `main` width override.
   The falsification is a vertical ruler down the wordmark's left edge on
   docs, www and the control signed-out page at 1440px.

Land both in `speechrelay-www`, `vendor-pin.mjs rehash` once, commit, then
update the pin in control, play, docs and status once and run each consumer's
full check set (play's `pnpm test:e2e` included). Both issues require browser
screenshots (375, 768 and 1440px; #114 also asks for 1024px) and #113's
falsification greps the consumer sources for raw `rem`/`px`/`clamp()` sizes.

Do not start another shared-design-system change in the same session: these two
produce the session's one pin update.

## Pending owner question

None. No owner input needed for the next session.

## Live holds

- #107 remains held by the owner. Production schema is level with the code at
  `0014`, but storage is not enabled and `store_content` still refuses it.
  #143's dashboard half and #172's, #108's and #132's review items wait on the
  same thing.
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
- #142 and #148 are deployed at play `112d72e` and `status:review`; #142's
  trimmed-text notice still needs a screenshot in a real long session at 375,
  768 and 1440px.
- #125, #160 and #162 are deployed at www `a294167`, docs `a83dd6d`, play
  `112d72e`, control `86d3a4a` and `status:review`; #125's report-only CSP
  residual and #160's deploy-visibility spot-check are the open review items.
- #153, #181, #121, #122 and #180 are deployed at docs `a83dd6d` and
  `status:review`; #121 wants a look at the grouped nav and the current-page
  marker, and #122/#180 a look at `/streaming` and `/quickstart` with one copy
  press, at the three widths.
- #143 and #158 are deployed at docs `a83dd6d` and control `86d3a4a` and
  `status:review`; #158 wants a read of `/endpoints`, and #143's dashboard half
  the same keyboard pass in production once storage is live (#107).
- The waitlist table holds the one throwaway live-check row from #155, for the
  owner to export or remove when access opens. #118 remains the prerequisite
  for the playground's waitlist link to reach the page at all.
