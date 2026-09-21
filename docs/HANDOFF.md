# Handoff

Last updated: **2026-09-21**

## Maintenance contract

Every session must leave this file true. Every session rewrites this file from measurements made at the named SHAs. It
keeps the next tasks, the measured baseline, pending owner questions and live
holds; owner decisions belong in `dicon_serve/docs/DECISIONS.md`, standing rules
in `docs/STANDING.md`, and lessons in `docs/LESSONS.md`.

## Baseline — measured 2026-09-21

- `dicon_serve` `3d495b4` — unchanged this session. Docs-only: two
  owner-decision entries in `docs/DECISIONS.md`. Clean receipt and valid
  manifest; the last full core-environment suite, at `0be951a`, passed 784 tests
  with 13 skips.
- `speechrelay-www` `cc62ac5` — two commits this session: `5c37439` (#125 and
  #160) and `cc62ac5` (#162). 180 passed (20 files); all five receipt checks
  pass at `cc62ac5`; CI and the Dependency audit green. Pushed, so
  `www.speechrelay.online` serves the new headers.
- `speechrelay-control` `cfc9ad4` — two commits this session: `270e337` and
  `cfc9ad4`. 354 passed (41 files); all five receipt checks pass; CI and the
  Dependency audit green. Deployed `speechrelay-app`; `/robots.txt` and
  `/api/health` return `private, no-store`.
- `speechrelay-play` `e9615e2` — two commits this session: `5ae4f4e` and
  `e9615e2`. 217 passed (19 files); all five receipt checks pass; CI and the
  Dependency audit green, including the Chromium e2e job (not run locally this
  session). Deployed; the live CSP carries the app and worker origins.
- `speechrelay-docs` `39ca651` — two commits this session: `70a95a1` and
  `39ca651`. 134 passed (17 files); all five receipt checks pass at `39ca651`;
  CI and the Dependency audit green. Deployed.
- `speechrelay-status` `7040400` — unchanged this session. 84 passed (9 files);
  all five receipt checks pass.
- Workspace: 32 passed at this handoff with
  `/home3/adnan/conda-envs/dicon-cpu/bin/python -m pytest tests -q`.
  `workspace_doctor.py --probe-github` reports all six repositories clean, their
  doctors green and CI success on their default branches.

## This session

**#125, #160 and #162 are implemented, pushed, deployed and `status:review`** on
all four front ends. Each landed as two commits in each repository: the
`next.config.ts` headers together (one block serves both issues) and the budget
script. The `speechrelay-www` copy is the model and the other three mirror it
with only these site differences: play allows `microphone=(self)` and adds
`blob:` for the AudioWorklet plus the app and worker origins to its report-only
`connect-src`; control replaces public document caching with
`private, no-store` because every dashboard response is authenticated.

- **#125 — security headers and CSP.** Enforced `Content-Security-Policy`:
  `frame-ancestors 'none'`, `base-uri 'self'`, `object-src 'none'`,
  `form-action 'self'`. Strict target in `Content-Security-Policy-Report-Only`
  (no `'unsafe-inline'` or `'unsafe-eval'` in any `script-src`). HSTS with
  `includeSubDomains`, no `preload`. `X-Content-Type-Options`, `Referrer-Policy`
  and a per-site `Permissions-Policy`. Report-only is the ticket's documented
  fallback: a nonce needs dynamic rendering, which #160 deliberately avoided. A
  report-only strict policy logs the inline bootstrap by design (see
  `LESSONS.md`).
- **#160 — response caching.** Prerendered documents on www, docs and play are
  `public, max-age=300, stale-while-revalidate=86400`; control is
  `private, no-store`; hashed `/_next/static` keeps Next's immutable caching
  because the rule excludes it. `outputFileTracingRoot: process.cwd()` ends the
  workspace-lockfile tracing warning.
- **#162 — first-load JavaScript budget.** `scripts/check-bundle-budget.mjs`
  reads `.next/prerender-manifest.json`, sums and gzips each route's scripts and
  fails past `bundle-budget.json`. Seeded gzipped budgets: www 180 (measured
  170.6), docs 180 (166.6), play 200 (180.0), control 200 with no prerendered
  routes.

**Falsification.** #162: a throwaway `"use client"` route on docs using a 96 kB
module failed the check naming `/budget-probe` (217.7 kB gzipped, over by
37.7 kB), and removing it restored the pass. A first fixture that only read
`BLOB.length` was constant-folded away and proved nothing. #125/#160: every
header was read back from a running `next start` in each repository and, after
deploy, from all four live domains.

**Residual for review.** The report-only CSP reports the inline bootstrap on
every page, so #125's "no CSP violations logged" browser step cannot pass until
a nonce or hash pipeline exists, and that conflicts with #160's static caching.
This is documented, not hidden. #160's deploy-visibility spot-check (copy change
visible on a normal revisit within five minutes) is a manual owner step.

## Next session

The **docs navigation and link cluster**, three related issues in
`speechrelay-docs` that share `src/lib/content/blocks.ts`,
`src/components/article.tsx` and `src/lib/nav.ts`. None touches `src/design/`,
so nothing is re-pinned.

1. **#153 — link the waitlist** where three pages say to join it. Add an inline
   link form (or link block) to the content model and render real anchors to
   `https://speechrelay.online/waitlist`; the content-policy origin test must
   still be what catches a bad origin. Reuse one shared constant for the
   repeated sentence.
2. **#181 — link the topic map and cross-references.** Every docs-home topic
   becomes a link that matches `src/lib/nav.ts` (a test fails on a missing or
   extra route); link the playground, dashboard and waitlist to their
   first-party origins.
3. **#121 — style and group the docs navigation and mark the current page.**
   Fix it locally in `speechrelay-docs` with a nav CSS module and
   `aria-current="page"`, and put the grouping in `nav.ts`, not the layout. Only
   touch the shared chrome if a shared style is genuinely the right home, and
   then land it in `speechrelay-www` first and re-pin every consumer once.

#180 (Quickstart as a copyable first integration) is the next candidate after
this cluster; it shares the code-block presentation with #121 and #122 and is
larger, so it gets its own session.

## Pending owner question

None. No owner input needed for the next session.

## Live holds

- #107 remains held by the owner. Production schema is level with code, but
  storage is not enabled and `store_content` still refuses it.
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
- #125, #160 and #162 are deployed at www `cc62ac5`, docs `39ca651`, play
  `e9615e2`, control `cfc9ad4` and `status:review`; #125's report-only CSP
  residual and #160's deploy-visibility spot-check are the open review items.
