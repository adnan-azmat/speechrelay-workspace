# Chrome and identity acceptance: #166, #185, #179, #167

Taken 2026-09-23. Local evidence is on production builds (webpack/WASM fallback)
served by `next start`: www `7c1a5a9`, docs `4c9eed8`, play `307f4fe` then
`6164356`, control `564594d`, status `7aab6a8`. Live evidence is on the deployed
sites during a bounded fleet pass. Fixture evidence is labelled as such and is
not live integration proof.

Drivers (throwaway): `chrome.mjs` (header, footer, menu, 404s), `footer.mjs`,
`states.mjs` (interaction matrix, reduced motion), `anim.mjs`, `disabled.mjs`,
`offorigin.mjs`, `force-error.mjs` (run against worktree builds that added an
uncommitted `/force-error` route), `live.mjs`, `text.mjs`. The play spec
`zz-accept.spec.ts` ran from a worktree and was never committed.

## Defects found and fixed

- **The footer did not stay at the bottom of a short page** (#185 criterion).
  On every site a 404 left it at 504–680px of a 900px viewport. www `7c1a5a9`
  makes `body` a column at least `100svh` tall with `main` taking the slack.
  After the fix, every 404 on all four sites and all three widths ends at 900
  with zero extra scroll, and long pages end exactly at the footer (`footer.log`,
  `chrome.log`).
- **The footer had no Sign in link, and only www linked the DPA** (#185).
  `SiteFooter` now ends its routes with an `Access` link, defaulting to Sign in.
  The shared `LEGAL_LINKS` includes the published `/dpa`. Control passes
  Dashboard when signed in (control `564594d`), and play passes it from the same
  account answer as its header (play `6164356`; an e2e assertion covers both
  states).
- Re-pinned once in docs, play, control and status.

## #185 and #179: header, footer and menu (`chrome.log`, `play-signedin.log`)

- Header on all five sites: Product, Pricing, Playground, Docs in `Site`;
  access (Sign in) apart in `Account`. Status is checked locally; it is undeployed.
- Mobile menu at 375 and 768 on all five sites: Tab reaches Menu in 3 stops,
  Enter opens it (`aria-expanded=true`), links carry a solid 3px ring, and Escape
  closes it and returns focus to Menu.
- Play signed in (e2e fixture): the header shows "Ada / Dashboard / Sign out" at
  all widths, and the footer shows Dashboard after the fix. The menu at 375
  reaches Sign out; Escape returns focus to Menu.
- Control signed in: covered by `tests/nav.test.tsx` (header and footer).
  The live signed-in run was handed to the owner during the fleet pass.

## #167: states, motion, error and not-found

- 404: branded on www, docs, play and control, each with a way back, no stock
  text, and the footer at the viewport bottom. Status has the stock 404 (#232).
- Forced error, on all four sites at all three widths: the "This page could not
  be shown" boundary renders inside the chrome. At 375 "Try again" is reached
  by Tab with a solid ring, and Enter re-renders the segment to "Recovered
  after retry" (`force-error.log`). Control's copy adds the contact address.
- Interaction matrix (`states.log`, `disabled.log`):
  - Hover: a filled `.button` darkens its edge to text, with no underline.
  - `.buttonSecondary`, Menu, the copy and replay buttons: hover also takes
    the inset surface.
  - Links: hover takes ink.
  - Active: `translateY(1px)`.
  - Keyboard focus: a solid 3px `--focus-ring` everywhere, including on the
    filled button.
  - Disabled (a control inserted beside the real one): fill dropped to the
    inset surface, muted label, `not-allowed` cursor, opacity 1.
  - All of this matches the control contract in `DESIGN_PRINCIPLES.md`.
- Reduced motion: every transition computes to 0.01ms. After load, no animation
  runs on any site. Without the setting, only the home replay's voice meter
  animates.
- Not verified: the dashboard's own `error.tsx` and `loading.tsx` need a
  session. The throttled dashboard transition is a live signed-in check.

## #166: identity in the tokens

- The written direction, roles for every colour, and what the accent is for
  are in `DESIGN_PRINCIPLES.md` §"The identity: Transcript".
- The old values `#0b1120`, `#131c2f` and `#8fb8ff` appear 0 times.
- Surfaces: page, sheet and inset. The block rule and the control border are
  split. Focus is its own token.
- Eight speaker colours per mode, all used as foregrounds (the rule and the
  name) and measured at worst 4.97:1. No text sits on a speaker fill, so no
  per-speaker ink is needed. Every turn also carries the name.
- `contrast.test.ts` re-measures every figure, and the www suite passes (244).
- The mark is the favicon on all four sites (`icon.svg`, `favicon.ico`,
  `apple-icon.png` all 200, same origin). There are zero off-origin requests on
  www `/`, `/pricing`, docs `/streaming`, play and control `/signin`
  (`offorigin.log`).
- `vendor-pin check` reports ok in all four consumers after the re-pin.

## Checks

- www: format, lint, typecheck, 244 tests, build and bundle budget.
- docs: all checks pass, 187 tests.
- play: 265 tests, 56 chromium e2e.
- status: 91 tests.
- control: 475 tests. One load timeout on the login node (load average 63) in
  `history-continuation.test.ts`; that test passes alone with a longer timeout
  and passes in CI.
- CI is green on all five pushed SHAs.

## Live pass (owner-approved, bounded; DECISIONS 2026-09-23)

- Both scale sets went 0 → 1 at 10:14:59Z. `/ready` answered 200 through
  `api.speechrelay.online` at 10:18:26Z (3 min 27 s); `/health` answered 200.
- Deployed play, www, docs `/quickstart` and control `/signin` were checked
  signed out at 375, 768 and 1440 (`live/`, `live.log`). There was no overflow,
  no console error and no failed request. The play gate and the header's Sign
  in rendered as on the fixtures.
- The signed-in run was the owner's; its result and the scale-down time are
  recorded on the issues and in the handoff.
