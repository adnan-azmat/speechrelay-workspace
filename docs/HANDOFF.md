# Handoff

Last updated: **2026-09-18**

## Maintenance contract

**Every session must leave this file true** — not merely updated. At the end of
every session:

1. Rewrite the baseline and next-session sections from what you measured, not
   from what this file said when you started. Every SHA and test count here is
   one you ran yourself, dated, at a SHA you name.
2. Replace facts; never append "Update:" beneath an old one. Keep this file
   under 300 lines.
3. Owner decisions go to `dicon_serve/docs/DECISIONS.md`; this file points at
   the record and is not the record. Standing rules go to `docs/STANDING.md`,
   cross-repository lessons to `docs/LESSONS.md`, repository traps to that
   repository's `AGENTS.md`.
4. Reality wins: if this file disagrees with the code, an issue or `git log`,
   the file is the bug. Fix it.

## Baseline — measured 2026-09-18 (identity session)

All five front ends moved this session and every one was checked on its clean
checkout — `format:check`, `lint`, `typecheck`, `test`, `text-hygiene`, `build`
(control with `DATABASE_URL=postgresql://replace-me`) — then CI green on each
pushed SHA. The www CI run's steps were read individually, not just its badge.

- `speechrelay-www` `fd52d12` — 109 passed.
- `speechrelay-control` `7162a30` — 295 passed.
- `speechrelay-play` `e38c7f2` — 181 passed. `test:e2e` not run: the change
  renders nothing.
- `speechrelay-docs` `9fc5b2f` — 119 passed.
- `speechrelay-status` `309b6d9` — 79 passed.
- `dicon_serve` `5acbc4f` — only `docs/DECISIONS.md` changed. Receipt written;
  text hygiene passes, `governance_tests` records `unknown` from the doctor's
  10 s cap, so the two files were run directly: 17 passed. The fast tier last
  counted 784 passed, 13 skipped at `ddd81f2`.
- Workspace tests: 29 passed, under
  `/home3/adnan/conda-envs/dicon-cpu/bin/python` — a bare `python` here is
  miniconda 3.9 and dies inside `antlr4` before collecting. The workspace doctor
  with `--probe-github` reported overall ok.
- Open `status:ready` issues: 57 (55 last session, plus #166 and #195 unblocked
  by the owner's pick, minus #168 now in review, plus #196 filed blocked).

## Last session

- **#168** (review; www `fd52d12`, control `7162a30`, play `e38c7f2`, docs
  `9fc5b2f`, status `309b6d9`): `src/design/DESIGN_PRINCIPLES.md` is the written
  front-end standard, tool-neutral, vendored into all five repositories and
  required by each `AGENTS.md`. Corrected against the repository where #168's
  drafted text was stale: self-hosted open-licence fonts are allowed, the www
  content rule bans *any digit* in the rendered home page, `--measure` is 68ch,
  and the scope is five repositories because status carries the copy too.
  Falsified: one byte appended to the status copy failed 2 of 3 tests in
  `tests/design-system.test.ts`; restored and re-checked identical.
- **#166 and #195** (ready, nothing committed): three identity directions drawn
  and shown side by side — A "Instrument" (graphite, IBM Plex, action/live/focus
  split), B "Two voices" (plum-charcoal, Space Grotesk, a violet-and-coral pair
  doubling as the speaker system), C "Transcript" (paper and ink, Source Serif 4,
  rules instead of cards). Each with mark, horizontal and stacked lock-ups, a
  monochrome version, a 16/32px favicon test, the typeface specimen and scale,
  every token's job with its measured WCAG ratio, the speaker set and an honest
  trade-off. Canvas: <https://claude.ai/artifact/J6q24Y6zYFw9FT22tmzGbT>.
- **The owner chose C, "Transcript"**, and said in the same message that a
  future release carries one to eight speakers in a single audio. The design was
  revised before anything landed: eight speaker colours per mode (sixteen values,
  all AA, 5.6:1 lowest), the mark's four strokes are turns rather than speakers,
  and past eight the name carries the identification alone. Recorded in
  `dicon_serve/docs/DECISIONS.md` and on both issues; the canvas's page one is
  the chosen identity, page two keeps the unchosen work.
- **#196** filed (blocked, needs-owner): what one-to-eight speakers costs
  outside the design — four Sortformer slots is a measured default, the
  four-core worker and flat price were sized to four speakers, `auto` counts as
  four in the contract, and www copy says "up to two speakers". No claim
  changed anywhere.

## Owner action awaited: signed-in click-through

Not run yet; it now also covers this session's work. In a normal browser
profile with a real microphone, starting signed out of `app.speechrelay.online`:

1. Open `https://app.speechrelay.online`. Expect the new sign-in page: "Sign in
   to SpeechRelay", "Continue with GitHub", "Continue with Google", links to
   the privacy policy and terms, dark even if your system is in light mode.
2. Cancel the provider's consent screen. Expect to come back to that page with
   "Sign-in was cancelled or not allowed, so no account was created."
3. Sign in. Expect the dashboard: Overview/Usage/Settings tabs, "Signed in with
   GitHub as <your name>." and a Sign out button, the organization and project
   marked with a tick, and no email anywhere.
4. Open Settings. Expect account, organizations and projects, retention,
   "Erase playground history" and the note about account deletion.
5. Press Sign out. Expect the sign-in page saying "You are signed out." Going
   back to `/dashboard` must ask you to sign in again.
6. The playground steps from the previous handoff still apply (#129, #170,
   #130, #164, and #161's screen-reader pass): sign in from
   `https://play.speechrelay.online`, expect to land back on the playground;
   "Start microphone" prompts once; the level meter moves and a muted
   microphone is reported; "Sign out" there now shows a "Sign out of
   SpeechRelay?" page and returns you to the playground.
7. In the browser's cookie view, confirm the session cookie for
   `app.speechrelay.online` has no `.speechrelay.online` domain.

If every step matches, close #163, #123, #171, #129, #170, #130 and #164, and
#161 on the screen-reader step. Anything that does not match is fixed before
the tasks below. #154 can close on a signed-in check that a refused attempt
stops counting once its token has expired.

## Next session

Land the chosen identity. The direction, both mode palettes, the eight speaker
pairs with their measured ratios, the mark and the lock-ups are settled and
drawn on the canvas above — read it and
`speechrelay-www/src/design/DESIGN_PRINCIPLES.md` before starting. Load the
`frontend-design` skill; `svg-design` from `tryopendata/skills` is optional now
that the mark is drawn. Work in `speechrelay-www/src/design/` first, commit,
then one `vendor-pin.mjs update` in each of the four consumers.

1. **#166** — the tokens. Both modes in `tokens.css` (paper for www and docs,
   ink for play and control), two surface elevations each, a control-border
   token at 3.4:1, the action / live / focus split, and the eight speaker
   colours with their inks. Record every measured ratio beside its token.
   Commit the three OFL font families to `speechrelay-www` and serve them
   same-origin — no third-party request anywhere, which
   `tests/content-policy.test.tsx` already guards on www. Expect
   `tests/design-system.test.ts` and `tests/site-chrome.test.tsx` to need
   updating in all five repositories.
2. **#195** — the mark as inline SVG in `site-chrome.tsx`, the wordmark set in
   Source Serif, horizontal and stacked lock-ups, then #152's favicons and app
   icons for all five sites from the same drawing.
3. **#192** (semantic state and control tokens) if the session has room; it is
   much cheaper straight after the palette lands.

A push to www, docs, play or control deploys it, in both modes, with no staging
step. Screenshots at 375, 768 and 1440px are required before each push, and
with two modes that is twice per page. Landing #166 alone is a full session; do
not start #195 until the tokens are green everywhere.

Nothing else may touch `speechrelay-www/src/design/` or its vendored copies
during this group.

Safe alternate if the identity work is blocked: **#183** (self-serve account
deletion, large and security-sensitive; follow the ledger and blob-before-grant
rules in DECISIONS) or **#190** (remove key issuance while the API is closed —
decided, and it needs #155's waitlist to be real).

Also close **#137** once its first scheduled "Dependency audit" run appears
(due Monday 2026-09-21 06:17 UTC) in all five Actions tabs.

## Pending owner questions

None. Asked and answered on 2026-09-18: the identity is direction C
"Transcript", the design plans for one to eight speakers per audio, key
issuance is hidden while the API is closed, and the docs site gets no search
(`dicon_serve/docs/DECISIONS.md`). The signed-in click-through above is an
owner action, not a question; #196 needs the owner but blocks nothing.

## Live holds

- The owner holds #107 until further notice. Production Neon has applied
  control migrations up to `0006`; `0007`–`0012` wait for #107 and need the
  owner's authorization.
- In review, not to be re-implemented: #35, #43, #108, #137, #129, #170, #130,
  #154, #164, #161, #163, #123, #171, #168.
- Blocked on the owner: #196 (whether one to eight speakers is a measurement to
  attempt on the current Sortformer path, and whether the flat price survives
  it). It blocks nothing else; the design already plans for eight.

## Grouping notes for choosing later sessions

- The design-system group edits `speechrelay-www/src/design/` and its vendored
  copies: #168 is done, then #166/#195, #192, #113, #114, #135, #149, #143,
  #126, #152, #177, #179 and #185. Run them in consecutive sessions with nothing
  else touching those files in between, and re-pin the consumers once at the end.
  Two modes now: a change to either paper or ink is checked in both.
- #125 and #160 both edit every `next.config.ts`. #125's CSP must allow what
  the new `/signin` page loads, which is nothing third-party, and play's
  `connect-src` must allow the app origin.
- #142, #148, #174, #175, #176, #187 and #188 share
  `speechrelay-play/src/app/playground.tsx`; #142 bounds the
  `{ speakers, turns }` model from #165 and must keep `conversation()` and the
  no-rewrite test; #148 rewrites the worklet message handler that feeds #164's
  level meter, so keep the meter reading every frame.
- In `speechrelay-control`: #172 (history detail) follows #123 and waits on
  #99/#107; #191 (honest usage and history states) shares the history panel
  with #108; #190 needs #155's waitlist; #183 builds on the Settings page #171
  created; #138's first-run copy now shares `/signin` and the dashboard shell.
- #178 (homepage example) follows #115, and #184 (lead with what is usable)
  should land with #115 and #186.
- The playground's audio sentence (`HOW_IT_WORKS_AUDIO`) must change in #99's
  release together with the legal copy (noted on #99).
