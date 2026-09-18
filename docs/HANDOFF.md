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

## Baseline — measured 2026-09-18 (Transcript tokens session)

All five front ends moved this session and every one was checked on its clean
checkout — `format:check`, `lint`, `typecheck`, `test`, `text-hygiene`, `build`
(control with `DATABASE_URL=postgresql://replace-me`) — then CI green on each
pushed SHA. The www and control CI runs' steps were read individually, not just
their badges: install, format:check, lint, typecheck, test, build and text
hygiene all ran.

- `speechrelay-www` `c6b6edb` — 145 passed (16 files), 36 of them the new
  `tests/contrast.test.ts`.
- `speechrelay-control` `8e0bf13` — 295 passed (33 files).
- `speechrelay-play` `3af0430` — 181 passed (16 files), plus `test:e2e`
  31 passed in Chromium.
- `speechrelay-docs` `8896a61` — 119 passed (15 files).
- `speechrelay-status` `6e6107e` — 79 passed (8 files).
- `dicon_serve` — unchanged this session at `5acbc4f` until the handoff commit
  adds `docs/DECISIONS.md`. The fast tier last counted 784 passed, 13 skipped at
  `ddd81f2`.
- Workspace tests: rerun at the end of this session under
  `/home3/adnan/conda-envs/dicon-cpu/bin/python` — a bare `python` here is
  miniconda 3.9 and dies inside `antlr4` before collecting.
- Open `status:ready` issues: 56 (57 last session, minus #166 now in review).

## Last session

- **#166** (review; www `c6b6edb`, docs `8896a61`, play `3af0430`, control
  `8e0bf13`, status `6e6107e`, all CI green): the Transcript identity is in the
  token layer of all five repositories. `tokens.css` carries both modes — paper
  by default, ink behind `data-mode="ink"` on `<html>` for play and control —
  with three surfaces each, the block rule split away from a control edge that
  clears 3:1, the action/live/focus split, and eight speaker colours per mode.
  Source Serif 4, IBM Plex Sans and IBM Plex Mono are committed as Latin subsets
  (111 KB) with their SIL Open Font License notices and served same-origin;
  a production build confirmed the three faces are emitted to
  `/_next/static/media/` and that the pages make **no off-origin request**.
  `DESIGN_PRINCIPLES.md` gained the written direction and the contrast table.
- **Two values on the owner-approved sheet failed measurement** and were
  corrected before landing: the paper control border `#8f8878` measures 2.80:1
  on the inset surface — under the non-text floor, the same defect #149 found in
  the old palette — and the ink one `#6e6e66` had no margin at 3.07:1. Now
  `#807966` and `#76766d`. Recorded in `dicon_serve/docs/DECISIONS.md`; the
  direction itself did not change, so it needed no new approval.
- **The contrast table is executable.** `speechrelay-www/tests/contrast.test.ts`
  parses `tokens.css` and re-measures every pair in both modes. Falsified:
  restoring `#8f8878` fails it with `expected 2.8026271419323114 to be greater
  than or equal to 3`.
- **`speechrelay-play` moved off the old palette too.** It carried eighteen
  hardcoded dark-navy values that re-pinning alone would have shipped onto a
  warm-black page with every check still green. Speaker lanes now take
  `--color-speaker-1..4` (four, because Sortformer has four slots), the lit
  level bar takes `--color-live` rather than the accent, and the gradient and
  drop shadow are gone. The rest of #120 — every link styled as a primary
  button, the all-caps eyebrow — is untouched and still #120's.
- **Screenshots** at 375, 768 and 1440px, in both modes: www `/`, `/pricing`,
  `/waitlist`, `/privacy`; docs `/` and `/quickstart`; the playground; control
  `/signin`. No horizontal scroll at 375px anywhere.
- **#196** remains filed and blocked on the owner; it blocks nothing.

## Owner action awaited: signed-in click-through

Not run yet; it now also covers this session's work. **Every site looks
different since 2026-09-18**: `www` and `docs` are now a warm paper page with
serif headings, and `app` and `play` are a warm near-black ("ink") with the
same serif. That is the Transcript identity landing, not a fault. The dashboard
being dark whatever your system is set to is still correct. In a normal browser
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

Finish the identity: the mark, the icons, then the control tokens. The palette
is live, so read `speechrelay-www/src/design/DESIGN_PRINCIPLES.md` — it is now
the record of the direction — and the canvas above for the mark's drawing. Load
the `frontend-design` skill. Work in `speechrelay-www/src/design/` first,
commit, then **one** `vendor-pin.mjs update` in each of the four consumers at
the end of the group, not once per issue.

1. **#195** — the mark as inline SVG in `site-chrome.tsx`, plus horizontal and
   stacked lock-ups. The wordmark is already set in Source Serif, so this is
   the symbol and the lock-ups only. The drawing is settled and owner-approved:
   four turns alternately indented on a 24-unit grid, two strokes in the text
   colour and two in the accent, `stroke-width` 2.6, round caps, dropping to
   three strokes at 16px. Changing the drawing goes back to the owner. It must
   be inline SVG with no network request — www's
   `tests/content-policy.test.tsx` fails on any embedded image.
2. **#152** — favicons and app icons for all five sites from that same drawing,
   so tabs and shared links stop being blank.
3. **#192** — semantic state and control tokens, in **both** modes:
   `--color-success`, `--color-danger`, `--color-info` each with an ink,
   `--control-height`, `--control-radius`, `--focus-ring`, and the written
   control contract. `--color-focus` already exists and is done. Extend
   `tests/contrast.test.ts` to the new tokens rather than writing ratios by
   hand. **The owner decided on 2026-09-18 that this retires the 999px pill
   button** across all four live sites — a visible change on every page.

A push to www, docs, play or control deploys it, in both modes, with no staging
step. Screenshots at 375, 768 and 1440px are required before each push, and
with two modes that is twice per page.

Nothing else may touch `speechrelay-www/src/design/` or its vendored copies
during this group. Before re-pinning a consumer, **grep it for literal hex
values** — that is how play's eighteen leftovers were caught this session.

Safe alternate if the identity work is blocked: **#183** (self-serve account
deletion, large and security-sensitive; follow the ledger and blob-before-grant
rules in DECISIONS) or **#190** (remove key issuance while the API is closed —
decided, and it needs #155's waitlist to be real).

Also close **#137** once its first scheduled "Dependency audit" run appears
(due Monday 2026-09-21 06:17 UTC) in all five Actions tabs.

## Pending owner questions

None. Asked and answered on 2026-09-18: the identity is direction C
"Transcript", the design plans for one to eight speakers per audio, key
issuance is hidden while the API is closed, the docs site gets no search,
**#192 retires the pill button**, and **#195/#152 go before the home-page
rebuild** (`dicon_serve/docs/DECISIONS.md`). The signed-in click-through above
is an owner action, not a question; #196 needs the owner but blocks nothing.

## Live holds

- The owner holds #107 until further notice. Production Neon has applied
  control migrations up to `0006`; `0007`–`0012` wait for #107 and need the
  owner's authorization.
- In review, not to be re-implemented: #35, #43, #108, #137, #129, #170, #130,
  #154, #164, #161, #163, #123, #171, #168, #166.
- Blocked on the owner: #196 (whether one to eight speakers is a measurement to
  attempt on the current Sortformer path, and whether the flat price survives
  it). It blocks nothing else; the design already plans for eight.

## Grouping notes for choosing later sessions

- The design-system group edits `speechrelay-www/src/design/` and its vendored
  copies: #168 and #166 are done, then #195/#152, #192, #113, #114, #135, #149,
  #143, #126, #177, #179 and #185. Run them in consecutive sessions with nothing
  else touching those files in between, and re-pin the consumers once at the end.
  Two modes now: a change to either paper or ink is checked in both, and
  `tests/contrast.test.ts` in www must cover any new colour token.
- #149 (the border at 1.43:1) is fixed by #166's `--color-control-border`, which
  is measured against every surface. Check it before reworking that issue.
- #115, #184 and #178 rebuild www's home page. The four-card grid contradicts
  the principles' "rules and indents instead of cards"; the owner accepted that
  gap on 2026-09-18 rather than rushing it, so it is a known state, not a bug to
  fix in passing.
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
