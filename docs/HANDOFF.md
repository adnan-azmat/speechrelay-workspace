# Handoff

Last updated: **2026-09-17**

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

## Baseline — measured 2026-09-17

Revisions at the end of the session, each with CI green (every job's steps
checked as run, not only the badge):

- `dicon_serve` `c2fdf6e` — only `docs/DECISIONS.md` changed this session.
  Fast tier last counted 784 passed, 13 skipped at `ddd81f2`; later commits
  changed only `docs/DECISIONS.md`.
- `speechrelay-www` `2e94e35` — unchanged; format, lint, typecheck, test (108),
  build passed.
- `speechrelay-control` `1d4c775` — format, lint, typecheck, test (282), build
  pass.
- `speechrelay-play` `9025b15` — format, lint, typecheck, test (160), build pass;
  Chromium e2e 16 passed locally and in CI.
- `speechrelay-docs` `9aa2e1d` — unchanged; same five checks passed (test 117).
- `speechrelay-status` `7c64d14` — unchanged; same five checks passed (test 79).
- Check receipts written on control `1d4c775` and play `9025b15` record all five
  checks as pass; the `dicon_serve` `c2fdf6e` receipt records text hygiene and
  governance tests pass (run with the `dicon-cpu` Python first on `PATH`).
- Live, verified with `curl` and headless Chromium, signed out: the playground
  shows "How it works" and "You are not signed in", with no Start button and no
  `getUserMedia` call. Its sign-in link reaches the Auth.js page (GitHub,
  Google) through `app.speechrelay.online/playground`. The account route
  answers `{"signed_in":false}` to the playground origin and 403 to any other,
  and Auth.js stores the playground, but not a look-alike host, as the sign-out
  destination. The live fleet reported `unknown`.
- Workspace tests (`python -m pytest tests -q`): 29 passed; the workspace doctor
  with `--probe-github` reports overall ok, with #154, #139 and #150 open.
- Open `status:ready` issues in the queue: 44.

## Last session

Built the playground front door (#129, #170, #130), all now in review:
- control: a read-only account route, a parameter-free `/playground` return
  route, a sign-out redirect allowlist, and a dashboard link to the playground.
- play: a "How it works" section, an account section, and an account re-check
  before the microphone.

Signed-out states are verified live; signed-in states are covered by e2e
fixtures only. Per the owner's decision, the three issues close on the owner's
signed-in click-through (script below). The owner decided #139: the at-capacity
copy loses its "few minutes" timeframe and nothing promises a wait
(`dicon_serve/docs/DECISIONS.md`, "The at-capacity copy sets no timeframe, and
nothing promises a wait").

## Owner action awaited: signed-in click-through (#129, #170, #130)

In a normal browser profile, starting signed out of `app.speechrelay.online`:

1. Open `https://play.speechrelay.online`. Expect "How it works", "You are not
   signed in" and "Sign in with Google or GitHub", and no "Start microphone".
2. Click "Sign in with Google or GitHub" and sign in. Expect to land back on the
   playground, not the dashboard, showing "Signed in with GitHub as <name>" (or
   Google), "Your dashboard", "Sign out" and "Start microphone". No email is
   shown.
3. Click "Start microphone". Expect exactly one browser microphone prompt. With
   the fleet stopped, expect the fleet-down message instead of a prompt.
4. Open `https://app.speechrelay.online/playground` while signed in. Expect to go
   straight to the playground.
5. Open the dashboard. Expect an "Open the playground" link.
6. On the playground, click "Sign out" and confirm. Expect to return to the
   playground, signed out.
7. In the browser's cookie view, confirm the session cookie for
   `app.speechrelay.online` has no `.speechrelay.online` domain.

If every step matches, the next session closes the three issues on that result.
If any step does not match, fixing it comes before the tasks below.

## Next session

Honest refusals on the playground. Items 1 and 2 edit the at-capacity path in
`speechrelay-play` (`playground.tsx`, `src/lib/messages.ts`), so do them in
order.

1. **#154**: a refused session is free (owner decision, option 1).
   - Release a grant that settles at zero audio within its token lifetime in
     `reconcileLedger`, and make the daily count ignore released grants.
   - Bound repeated presses on the at-capacity and fleet-down states. Start
     already skips the token when the fleet probe says down.
   - Keep #87's property: a user at the limit gets no token by reloading.
   - If this needs a schema change, stop and ask: production Neon stops at
     `0006`, held with #107.
2. **#139**: per the owner's decision, the at-capacity copy says the session was
   not started and capacity is limited, with no timeframe. Update play's
   content-policy test that pins the old wording. In www, `PLAYGROUND_CTA.note`
   says a session "may be refused", not "may wait". Fleet-down copy is
   unchanged. Re-fetch both live pages after deploy.
3. **#150**: in docs (home Availability, pricing), say the playground needs
   Google or GitHub sign-in and that free use per account is limited, in
   wording consistent with play `9025b15` `HOW_IT_WORKS_STEPS`. No numeric
   allowance. Make the authentication scope list complete, or scope it
   explicitly.

Also close **#137** once its first scheduled "Dependency audit" run appears
(due Monday 2026-09-21 06:17 UTC) in all five Actions tabs; before then leave it
in review.

Safe alternate if one is blocked: #147 (plain words for playground states) or
#146 ("Try again" destroys the transcript), both in `speechrelay-play`.

## Pending owner questions

None. The signed-in click-through above is an owner action, not a question.

## Live holds

- The owner holds #107 until further notice. Production Neon has applied
  control migrations up to `0006`; `0007`–`0012` wait for #107 and need the
  owner's authorization.
- In review, not to be re-implemented: #35, #43, #108, #137, #129, #170, #130.
- Blocked on the owner: #166 (visual identity).

## Grouping notes for choosing later sessions

- Six issues edit `speechrelay-www/src/design/` and its vendored copies: #168,
  #113, #114, #135, #149, #143. Run them in two consecutive sessions, #168
  first, with nothing else touching those files in between, and re-pin the
  consumers once at the end. #126 (canonical host) also edits `src/design/`
  (`sites.ts`, `site-chrome.tsx`), so it belongs with that group.
- #152 (share cards and icons) adds assets to `src/design/`, so it belongs with
  the design group; its `og:url` should follow #126's canonical host.
- #125 and #160 both edit every `next.config.ts`.
- #125's CSP must match what #163 does with the Auth.js sign-in page images, and
  play's `connect-src` must allow the app origin (status, account, token and
  attempt routes).
- #154, #139, #147 and #146 share `speechrelay-play/src/app/playground.tsx` and
  `src/lib/messages.ts`. #163 and #138 share control's signed-out
  `src/app/page.tsx`; every sign-in link there must keep an explicit
  `callbackUrl` (control `docs/TRAPS.md`).
- The playground's audio sentence (`HOW_IT_WORKS_AUDIO`) must change in #99's
  release together with the legal copy (noted on #99).
