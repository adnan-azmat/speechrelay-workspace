# Follow-through evidence — 2026-09-22

Start with [PUBLICATION.md](PUBLICATION.md). The [handoff](../../../HANDOFF.md)
names unfinished work; issue snapshots here are historical evidence only.

- `213-spec.md`, `213-review.md`, `213-tests.log`: 16 actual-handler fault cases.
  Run from control with `pnpm exec vitest run --config
  ../docs/planning/2026-09-22/follow-through/vitest-213.config.mts`.
  The harness uses local PGlite and disposable file records, never production.
- `tombstone-213.py`: run with the core CPU Python environment; directly imports
  the vendored worker verifier and exercises full/partial tombstone parsing.
- `adapter-213.cjs`: `node` protocol-model experiment, not an actual adapter.
- `locking-213.py`: local PostgreSQL lock experiment; pass a PostgreSQL bin
  directory. Uses a temporary Unix socket and no TCP listener. The companion
  JS uses actual two-client transactions and an observer, not actual handlers.
- `211-review.md`, `211-independent-review.md`, `browser-211-results.json`:
  bounded public acceptance with explicit fixture and keyboard coverage.
- `214-219-spec.md`, `shared-review.md`: shared implementation and critique,
  including the unaccepted docs print limitation. Capture runners depend on the
  existing play Playwright installation; no browser dependency was added to docs.
- `shared-browser.cjs` and `chrome-219.cjs`: www at localhost 3240.
  `play-browser-214.cjs`: play at localhost 3241 with the repository fake API and
  socket fixtures. `docs-print-219.cjs`: docs at localhost 3242.
  They capture states; they do not prove live auth, storage or inference.
- `play-e2e-standard.log`: the unchanged standard Chromium suite on port 3100.
  `play-e2e-214.log` preserves the earlier custom-port failure, whose fixed
  callback/clipboard origin assumptions were resolved by using the standard port.
- `public-final.cjs`: fresh read-only public render/print checks. POST requests
  are blocked on playground. `publication-probe.py`: GitHub read-only commit,
  workflow and Production deployment correlation.
- `speechrelay-*-checks.json` and logs: command exit codes and measured durations.
  `*-receipt.log`: clean-checkout evidence, including the initial and final
  control revisions. Build fallback warnings are environmental, not CI proof.

PNG captures and PDFs were inspected, not merely generated. The public playground
health state varies with timing; it is not running-fleet evidence. No legal source
wording was edited. Docs long-code printing remains an explicit #219 residual.
