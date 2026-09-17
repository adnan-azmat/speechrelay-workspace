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

## Baseline — measured 2026-09-18

- `speechrelay-control` `385efb0` — CI green, every step checked as run
  (install, format:check, lint, typecheck, test, build, text hygiene). Receipt
  written on the clean checkout, all five checks pass. `pnpm test` 295 passed
  (285 before this session).
- `dicon_serve` `eb6bc1c` — only `docs/DECISIONS.md` changed; receipt written,
  text hygiene and governance tests pass. The fast tier last counted 784
  passed, 13 skipped at `ddd81f2`.
- `speechrelay-www` `97bb9cb`, `speechrelay-play` `eacea02`,
  `speechrelay-docs` `02b41c4`, `speechrelay-status` `7c64d14` — unchanged this
  session; test counts 109, 181, 119, 79.
- Live, by `curl` on the deployed control plane: `/api/auth/signin` redirects to
  `/signin`, which contains "Sign in to SpeechRelay", GitHub and Google, and no
  `authjs.dev` or `__next-auth-theme`; `/api/auth/signout?callbackUrl=<play>`
  redirects to `/signout`; a forged `https://evil.example` callback becomes the
  app origin.
- Workspace tests (`python -m pytest tests -q`): 29 passed. The workspace doctor
  with `--probe-github` reported overall ok at the start of the session.
- Open `status:ready` issues: 55 (48 last session, plus #184–#193 and #195,
  minus #163, #123, #171 now in review and #194 closed).

## Last session

The sign-in to dashboard to sign-out journey in `speechrelay-control`, all
deployed to `app.speechrelay.online`:

- **#163** (review, `aefad27`): `/signin` replaces Auth.js's stock page —
  shared chrome, dark, one panel, "Continue with GitHub/Google" with committed
  inline SVG marks, privacy and terms links, readable messages for a cancelled
  or failed sign-in, an explanation when a provider is missing, and no echo of
  an unknown `?error=`. Signed-out `/` redirects there with an explicit
  callback. Sign-in runs through a server action; Auth.js re-checks the
  callback with `allowedRedirect`.
- **#123** (review, `1ffdd8a`): dashboard tabs (Overview, Usage, Settings), a
  scope bar whose organization and project switchers mark the current choice
  with `aria-current`, a filled chip and a tick, one region per job, and the
  header's 80rem width so tables fit.
- **#171** (review, `a785726`): every dashboard page shows "Signed in with
  GitHub as <name>." and Sign out; sign-out deletes the session row, clears the
  host-only cookie and lands on `/signin?signedOut=1`. A Settings page groups
  the account, organizations and projects, retention, playground-history
  erasure (moved from the history panel) and a note that account deletion is
  not available yet. The playground's sign-out link now reaches a branded
  `/signout` confirmation.
- Security reviewer on #163 and #171: no blocking findings.
- Second design and UX audit at the owner's request: four Codex `gpt-5.6-luna`
  high lanes with web search (marketing, playground, account journey, identity
  and docs). Findings checked against the code and filed as **#184–#195**; one
  lane finding was discarded as a false alarm (it read uncommitted work as a
  deployment mismatch). #194 was closed by owner decision.

Verifying signed-in pages locally is now possible: run a real Postgres from the
`embedded-postgres` npm package in the scratchpad, replay `drizzle/`, insert a
session row and set the cookie in Playwright (`docs/LESSONS.md`).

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

The visual identity, the owner's chosen focus (DECISIONS 2026-09-18). Load the
`frontend-design` skill first, and `svg-design` from `tryopendata/skills` for
the mark; work in `speechrelay-www/src/design/` only, and re-pin consumers at
the end of the group.

1. **#168**: write `src/design/DESIGN_PRINCIPLES.md` from the issue's drafted
   text, corrected where it is now false (a self-hosted open-licence typeface is
   allowed), rehash with `vendor-pin.mjs` and link it from each front end's
   `AGENTS.md`.
2. **#166 and #195 together**: three identity directions, each with palette,
   typeface (candidates IBM Plex Sans + Mono, or Inter; OFL, committed and
   served same-origin), a logo mark and wordmark, and a 16px favicon test.
   Show them to the owner as screenshots or a design canvas for one pick. Do
   not land tokens before the pick.
3. **#192** (semantic state and control tokens) once the palette is picked, if
   the session has room; otherwise leave it for the design group's second
   session with #113, #114, #149.

Nothing else may touch `speechrelay-www/src/design/` or its vendored copies
during this group.

Safe alternate if the identity work is blocked: **#183** (self-serve account
deletion, large and security-sensitive; follow the ledger and blob-before-grant
rules in DECISIONS) or **#190** (remove key issuance while the API is closed —
decided, and it needs #155's waitlist to be real).

Also close **#137** once its first scheduled "Dependency audit" run appears
(due Monday 2026-09-21 06:17 UTC) in all five Actions tabs.

## Pending owner questions

None. Asked and answered on 2026-09-18: the identity is next, key issuance is
hidden while the API is closed, and the docs site gets no search
(`dicon_serve/docs/DECISIONS.md`). The signed-in click-through above is an
owner action, not a question.

## Live holds

- The owner holds #107 until further notice. Production Neon has applied
  control migrations up to `0006`; `0007`–`0012` wait for #107 and need the
  owner's authorization.
- In review, not to be re-implemented: #35, #43, #108, #137, #129, #170, #130,
  #154, #164, #161, #163, #123, #171.
- Blocked on the owner: #166 and #195 (the identity pick, which is next
  session's deliverable).

## Grouping notes for choosing later sessions

- The design-system group edits `speechrelay-www/src/design/` and its vendored
  copies: #168 first, then #166/#195, #192, #113, #114, #135, #149, #143, #126,
  #152, #177, #179 and #185. Run them in consecutive sessions with nothing else
  touching those files in between, and re-pin the consumers once at the end.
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
