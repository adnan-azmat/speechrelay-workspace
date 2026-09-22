# Reproduce the local evidence

These are inspection harnesses, not installed product tooling or live integration
receipts. Run from the standard workspace path. They use already installed
Playwright Chromium from speechrelay-play and the existing site dependencies.
No accounts, storage, worker, Azure or inference calls are required.

- Play: from speechrelay-play run `pnpm test:e2e` (its webServer builds with fake
  origins); after completion start that build using
  `pnpm exec next start --port 3100 --hostname 127.0.0.1`. From the workspace run
  `node docs/planning/2026-09-22/implementation/verification/play-204-browser.cjs`
  and the analogous play-205/play-browser scripts. Fake account/socket/API
  intercepts are explicit in the scripts. Do not start them against production.
- Docs: `pnpm build` from speechrelay-docs, then
  `pnpm exec next start --port 3238 --hostname 127.0.0.1`. Run docs-208-browser,
  docs-209-browser and docs-final-browser scripts with node from the workspace.
  Clipboard success is stubbed for exact-byte comparison; the unavailable case
  deliberately removes clipboard and verifies selectable code. No-JS captures
  prove native disclosure/link operation, not JavaScript clipboard behaviour.
- Pricing: build www, start with the same command on port 3239, then run
  pricing-210-browser.cjs. It follows only the local waitlist page, submits no
  form and inspects the external playground href without starting a session.
- Control: run `node` on build-control-fixture.cjs, which generates actual
  component/CSS bundles under `/tmp/speechrelay-astra-20260922/control-fixture`.
  Serve that directory with `python -m http.server 3236 --bind 127.0.0.1` and run
  control-browser.cjs / control-207-browser.cjs. The minimal Next navigation/link
  substitutes are beside the builder. Requests are in-memory fixture responses.
- Backend reproductions: from speechrelay-control run `pnpm exec vitest run
  --config ../docs/planning/2026-09-22/implementation/verification/vitest-212.config.mts`
  and the analogous vitest-213.config.mts. These import actual app handlers with
  PGlite and fake storage/faults. They establish existing defects, not repaired
  implementations. They never enable production API entitlements.

Scripts write result JSON to `/tmp/speechrelay-astra-20260922` and screenshots to
the durable sibling screenshots directory. Create that scratch directory first
on a fresh host. Copy inspected final results into this directory. These paths
are reproducible workspace conventions, not dependence on private agent memory.
The public-review script is a separate read-only historical capture with
restricted requests; its screenshots do not identify a deployment SHA and are
not unmodified live account/worker proof. Do not use them to infer publication.

`*-checks.json` records commands and exit codes. Earlier failures are preserved;
REVIEW.md identifies the corrections and final runs. No receipt is attributed to
an uncommitted product revision. Reports elsewhere may name old scratch files;
these durable equivalents and scripts are the reproducible handoff.
