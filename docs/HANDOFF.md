# Handoff

Last updated: **2026-09-22**

## Maintenance contract

Every session must leave this file true. Every session rewrites this file from
measurements made at the named SHAs. It keeps the next tasks, the measured
baseline, pending owner questions and live holds; owner decisions belong in
`dicon_serve/docs/DECISIONS.md`, standing rules in `docs/STANDING.md`, and
lessons in `docs/LESSONS.md`.

## Baseline — measured 2026-09-22

- `dicon_serve` `4945fc5` — HEAD did not move this session. CI green.
- `speechrelay-www` `66a3a77` — HEAD did not move. CI green.
- `speechrelay-control` `8b07d16` — HEAD did not move. CI green.
- `speechrelay-play` `fba9188` — four commits for #174/#176/#188 plus one
  `AGENTS.md` trap note; app code is `31182ef`. 225 tests in 19 files and 42
  Chromium e2e tests pass; all five receipt checks pass at `fba9188`. Deployed:
  the live page chunk serves "Checking that you are signed in", "Session
  details" and "No speech was transcribed". CI and the Dependency audit are
  green on `fba9188`.
- `speechrelay-docs` `60ffed9` — HEAD did not move. CI green.
- `speechrelay-status` `da55a06` — HEAD did not move. CI green.
- Workspace: 32 passed with
  `/home3/adnan/conda-envs/dicon-cpu/bin/python -m pytest tests -q`.
  `workspace_doctor.py --probe-github` reports all six repositories clean,
  their doctors green and CI success on every default branch.

## This session

**#174, #176 and #188 are implemented, pushed, deployed and `status:review`.**

- **#174.** A new `checking` phase covers the sign-in and availability checks.
  The status line says what is being checked, then "Waiting for you to allow
  microphone access in your browser.", and "Connecting to SpeechRelay." only
  once the token request is under way. Start stays disabled from the first
  press (the phase leaves `idle` before the first await) and the pending state
  is that sentence, so no colour or motion carries it. A unit test presses
  Start without awaiting; an e2e holds the availability route open and checks
  the order in Chromium.
- **#176.** Exports say "Copy transcript so far" / "Download transcript so
  far" while the session runs and keep their plain names once it ends (an
  unconfirmed ending is never called final). A completed session with no words
  shows "No speech was transcribed" and #164's microphone advice instead of a
  final-transcript claim; the dropped-audio note stays beside it when present,
  because that may be why nothing was transcribed (the backpressure e2e covers
  both at once). An unmapped close leads with plain recovery copy and keeps
  its code as a trailing footnote.
- **#188.** One strip above the transcript while streaming: state words
  ("Listening", or "No sound reaching SpeechRelay" after five seconds of
  silence), an elapsed `mm:ss` clock from the local clock, and the existing
  level meter. The clock is a `role="timer"` outside every live region and is
  computed from `Date.now()` each tick, so it is never announced each second
  and does not drift in a throttled tab; the status sentence is visually
  hidden while the strip carries the same state and returns with the silent
  advice. On Finish the duration freezes into the result summary ("Session
  length: 01:05"), including the unconfirmed ending, and the observed delay
  moved behind a native "Session details" disclosure.
- **Checks and evidence.** At `fba9188`: `pnpm format:check`, `lint`,
  `typecheck`, `test` (225 passed), `build`, `doctor`; `pnpm test:e2e` 42
  passed at `31182ef` and again in the finishing suite after the keyboard
  edit. Screenshots looked at 375, 768 and 1440px in the listening and silent
  states; the disclosure was opened from the keyboard. Receipt:
  `.speechrelay/state/evidence/fba9188….json`.
- **One deploy.** The push to `main` auto-deployed `speechrelay-play`;
  production serves the new build. `speechrelay-play` `AGENTS.md` now records
  the page-style guard's hex-colour trap (`(#188)` in a CSS comment fails it).

## Next session

The shared header and footer across every site. #179 changes the header in the
supplier (`speechrelay-www/src/design/`), and #177 passes the legal links the
footer already accepts from each consumer, so land both in one supplier change
and one re-pin cycle: `vendor-pin.mjs rehash` in www, then `update --supplier
../speechrelay-www` once in control, play, docs and status. No other change to
`src/design/` in between.

1. **#179 — give the shared header task grouping and a real mobile menu**
   (P2, cross-repo). Group product destinations (Product, Pricing, Playground,
   Docs) apart from access (Sign in or Dashboard), reflecting what is actually
   available; at 375px use a deliberate compact layout or a labelled menu
   button with keyboard operation, Escape to close and focus return. Keep
   #135's current-page marker. Changed in `speechrelay-www/src/design/` and
   re-pinned in the four consumers. Load `frontend-design` on Claude Code
   (others read its `SKILL.md` and `DESIGN_PRINCIPLES.md`); screenshots at 375,
   768 and 1440px, keyboard and reduced motion.
2. **#177 — link Privacy and Terms from the playground, dashboard and docs
   footers** (P2, cross-repo). `SiteFooter` already takes `legalLinks`; pass it
   at each consumer pointing at the canonical www `/privacy` and `/terms`,
   and update the content-policy URL-origin allowlists to admit exactly those
   first-party URLs. No legal wording changes. Do it in #179's pin cycle.

Each ticket's Verification needs `pnpm format:check`, `pnpm lint`,
`pnpm typecheck`, `pnpm test`, `pnpm build`, `pnpm doctor` and `pnpm test:e2e`
in every repository it touches, plus the supplier pin checks.

## Pending owner question

None. No owner input needed for the next session.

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
- #142 and #148 are deployed at play `fba9188` and `status:review`; #142's
  trimmed-text notice still needs a screenshot in a real long session at 375,
  768 and 1440px.
- #125, #160 and #162 are deployed at www `66a3a77`, docs `60ffed9`, play
  `fba9188` and control `8b07d16` and `status:review`; #125's report-only CSP
  residual and #160's deploy-visibility spot-check are the open review items.
- #153, #181, #121, #122 and #180 are deployed at docs `60ffed9` and
  `status:review`; #121 wants a look at the grouped nav and the current-page
  marker, and #122/#180 a look at `/streaming` and `/quickstart` with one copy
  press, at the three widths.
- #143 and #158 are deployed at docs `60ffed9` and control `8b07d16` and
  `status:review`; #158 wants a read of `/endpoints`, and #143's dashboard half
  the same keyboard pass in production once storage is live (#107).
- The waitlist table holds the one throwaway live-check row from #155, for the
  owner to export or remove when access opens. #118 remains the prerequisite
  for the playground's waitlist link to reach the page at all.
