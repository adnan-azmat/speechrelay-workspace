# Recovery discovery, docs printing and streaming illustration

Session 2026-09-22. Start: six clean synchronized product checkouts, green CI,
workspace doctor OVERALL ok. Baseline product revisions are in the prior
`follow-through/PUBLICATION.md`. Central tasks #213 and #219, plus the owner's
explicit mid-session #220 request. No cloud resources, live accounts, storage
or API activation, production migrations or legal wording changes.

## Reproduce discovery

From `speechrelay-control`:

```sh
pnpm exec vitest run --config ../docs/planning/2026-09-22/recovery-print/vitest.config.mts adapter.test.ts
pnpm exec vitest run --config ../docs/planning/2026-09-22/follow-through/vitest-213.config.mts
```

From workspace, with a local PostgreSQL installation (the session reused an
existing embedded-postgres binary):

```sh
python docs/planning/2026-09-22/recovery-print/run-postgres.py /path/to/postgres/bin
```

The runner creates a disposable private Unix socket, applies the actual
migration journal, runs three actual-handler cases, then stops/removes the
server in `finally`. It requires no production configuration. SDK HTTP responses
are scripted offline; the recovery helpers are discovery prototypes. Neither
is live Azure/worker proof. See `213-review.md` and the control design for the
negative quiescence result. #221 tracks the separately reproduced diagnostic gap.

## Rendered evidence

`docs-browser.cjs` uses a built docs server on loopback port 3252;
`demo-browser.cjs` uses a built www server on loopback port 3250. Browser tooling
comes from the existing playground dependency, without adding it to docs/www.
Screenshot names specify width and state. The early demo run found a caption
height shift; final CSS reserves playback-label space. A raw-HTML page test
needed its existing text helper because individual words now have spans; it
still asserts the complete unchanged sentence. Final browser checks wait two
paint frames after pause before measuring compositor freeze.

Print PDF was checked with system `pdftotext -layout` and `-bbox`; all four
code strings match after whitespace normalization and no word crosses a page
boundary. `219-review.md` records inspected screenshots and evidence limits.
Production/CI correlation and final clean receipts belong in `PUBLICATION.md`.

`play-configured.cjs` uses the configured e2e build on loopback port 3254 and
existing fake socket/account fixtures. The standard `pnpm test:e2e` suite passed
53 journeys. `final-demo.cjs` covers final preference switching and an unconfigured
playground build; it is not signed-in proof. `public-final.cjs` only allows GET/HEAD
and verifies deployed illustration controls/completion plus printable code.

Captured command logs have trailing whitespace and terminal carriage returns normalized.
