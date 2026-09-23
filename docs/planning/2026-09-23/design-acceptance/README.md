# Design-system acceptance: #168, #113, #114, #192

Taken 2026-09-23 on local production builds (webpack/WASM fallback) served with
`next start`: www `9968f20` (the test-only commit `3263b3b` changes no page),
docs `b6529d4`, play `e0b2697`, control `8f1d0b1`. Fixture evidence only; no
live account, storage or fleet was involved. `drive.mjs`, `edges.mjs`,
`docs-copy.mjs` and `states.spec.ts` are the throwaway drivers; the spec was run
from `speechrelay-play/e2e/` and removed afterwards.

## #168 principles

- `src/design/DESIGN_PRINCIPLES.md` is byte-identical in www, docs, play,
  control and status (one sha256, `2fa6cc8b…`), is in `manifest.json`, and
  `vendor-pin.mjs check` reports ok in all four consumers.
- Every token the file names exists in `tokens.css`, except the retired
  `--radius-pill`, which it names only to say it is gone.
- Defect found and fixed: the file says its contrast table is re-measured by
  `tests/contrast.test.ts`, but the test only checked AA floors. www `3263b3b`
  compares each table figure with the measurement; all eleven rows match, and
  editing info's 6.85 to 6.86 fails. No `src/design/` file changed, so no re-pin.
- `content-policy`, `design-system`, `type-scale`, `site-chrome` and `contrast`
  tests pass; www full suite 242 passed.

## #113 type scale and #114 columns (`drive.log`, `edges.log`)

| page | 375 wordmark/h1 | 768 | 1440 | h1 at 1440 (size/weight/tracking/leading) |
| --- | --- | --- | --- | --- |
| www `/`, `/pricing` | 16/16 | 44/44 | 380/380 | 48.83px / 700 / -0.98px / 51.27px (display) |
| docs `/`, `/streaming` | 16/16 | 44/44 | 380/380 | 39.06px / 600 / -0.39px / 41.02px (3xl) |
| play `/` | 16/41 | 16/55 | 80/129 | 48.83px / 700 display |
| control `/signin` | 16/41 | 16/209 | 80/545 | 25px / 700 |

h2 is 31.25px / 600 / leading 1.2 everywhere, per `--text-2xl`. Tokens read
from the page: `--layout-page` 68ch on paper and 80rem on ink, `--page-gutter`
1rem, `--section-gap` 4rem. On play and control the chrome and `main` share the
container edge, and the heading is indented by the card or the centred sign-in
panel, as recorded on #114. Zero horizontal overflow on every page at every width.

Observation, not a failure: at 375px the fluid display step (36px) is smaller
than docs' fixed `--text-3xl` title (39px). The two sit on different sites.

## #192 state tokens

- `--color-highlight` and `--radius-pill` appear nowhere in the source or tests
  of the five repositories; outline overrides outside `src/design/` all use
  `--focus-ring`.
- Rendered states: www availability labels, success `#3f6420` / planned info;
  docs Copy result "Copied" in success `rgb(63,100,32)`; play "Transcript
  copied." in ink success `#b0cc82`, clearly apart from the accent (fixture);
  control sign-in danger border `#e8705c` and the "Your account was deleted."
  info border `#93b4ea`. Each carries its meaning in words too.
- The local control build shows "Sign-in is unavailable right now because no
  sign-in provider is set up", because no OAuth provider is configured locally.

## Keyboard

Tab at 375px: www 16 and 12 stops, docs 18 and 19, play 12, control 10; every
stop had a solid outline; the order starts with the skip link, the wordmark and
Menu.
