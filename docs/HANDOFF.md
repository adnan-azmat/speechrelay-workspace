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

- `dicon_serve` `997050b` — only `docs/API.md` (the `surface_playground` scope)
  and `docs/DECISIONS.md` changed since the fast tier last counted 784 passed,
  13 skipped at `ddd81f2`; CI fast tier, governance and deploy-asset jobs green.
- `speechrelay-www` `914fb79` — format, lint, typecheck, test (109), build,
  text hygiene pass.
- `speechrelay-control` `b405ac5` — format, lint, typecheck, test (285), build
  pass (tests counted at `cf6d629`; `b405ac5` adds only `docs/TRAPS.md`).
- `speechrelay-play` `8debca1` — format, lint, typecheck, test (162), build pass;
  Chromium e2e 17 passed locally and in CI.
- `speechrelay-docs` `02b41c4` — format, lint, typecheck, test (119), build,
  text hygiene pass.
- `speechrelay-status` `7c64d14` — unchanged; same five checks passed (test 79).
- Live, verified with `curl`: www says a session "may be refused" and no longer
  "may wait"; docs `/` and `/pricing` state the Google or GitHub sign-in and the
  per-account limit; docs `/authentication` lists `surface_playground`; the live
  play bundle carries the new at-capacity copy and the retry-stopped message,
  and "few minutes" appears nowhere in it.
- Check receipts written on www, docs, play and control at the SHAs above record
  all five checks as pass; the `dicon_serve` `997050b` receipt records text
  hygiene and governance tests pass (the first run recorded governance
  `unknown` under load; 17 passed when run alone, then the receipt was rewritten).
- Workspace tests (`python -m pytest tests -q`): 29 passed; the workspace doctor
  with `--probe-github` reports overall ok, with #147, #119 and #164 open.
- Open `status:ready` issues in the queue: 41.

## Last session

Honest refusals on the playground:
- **#154** (review): control releases a grant that expires with zero audio and
  the daily count ignores released grants; the state is re-derived each pass so
  late worker usage recounts (control `cf6d629`, trap in `docs/TRAPS.md`). No
  migration. Play stops offering "Try again" after three presses refused at
  capacity or with the fleet down (play `44531a4`). Proven offline and in e2e
  fixtures only; a refused attempt is free only once its token has expired.
- **#139** (closed): at-capacity copy sets no timeframe (play `8debca1`); the www
  note says a session may be refused (www `914fb79`). Verified live.
- **#150** (closed): docs state the sign-in and per-account limit and list every
  scope (`speechrelay-docs` `02b41c4`), with `surface_playground` added to
  API.md first (`dicon_serve` `997050b`). Verified live.

## Owner action awaited: signed-in click-through (#129, #170, #130)

Asked again at the end of this session: not run yet, kept pending. In a normal
browser profile, starting signed out of `app.speechrelay.online`:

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
If any step does not match, fixing it comes before the tasks below. #154 can
close on a signed-in check that a refused attempt stops counting once its token
has expired; it can ride on this click-through or on #107's verification.

## Next session

Playground states a visitor can read and hear. All three edit
`speechrelay-play/src/app/playground.tsx` (and `src/lib/messages.ts`), so do
them in this order, one commit each:

1. **#147**: replace the raw phase strings ("requesting mic", "Status: idle") in
   the button label and status line with plain words a visitor understands.
   Wording only; no styling (#120) or announcement (#119) changes.
2. **#119**: remove the nested `<main>` (the layout already renders one) and
   announce phase changes and terminal states through one live region, using
   #147's words. Control's `retention-panel.tsx` and `history-panel.tsx` show
   the existing pattern.
3. **#164**: show that audio is being captured and tell microphone failures
   apart; its text state goes through #119's live region. Stay out of
   `globals.css` token work (#120). #168 (design principles) has not landed;
   the issue's pointer to it is not a blocker.

Keep #154's refusal cap and the #139 wording while editing these states; the
recovery and content-policy tests pin both.

Also close **#137** once its first scheduled "Dependency audit" run appears
(due Monday 2026-09-21 06:17 UTC) in all five Actions tabs; before then leave it
in review.

Safe alternate if one is blocked: #146 ("Try again" destroys the transcript),
also in `playground.tsx`.

## Pending owner questions

None. The signed-in click-through above is an owner action, not a question.

## Live holds

- The owner holds #107 until further notice. Production Neon has applied
  control migrations up to `0006`; `0007`–`0012` wait for #107 and need the
  owner's authorization.
- In review, not to be re-implemented: #35, #43, #108, #137, #129, #170, #130,
  #154.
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
- #147, #119, #164 and #146 share `speechrelay-play/src/app/playground.tsx` and
  `src/lib/messages.ts`; #164 and #120 also share `globals.css`. #163 and #138
  share control's signed-out `src/app/page.tsx`; every sign-in link there must keep an explicit
  `callbackUrl` (control `docs/TRAPS.md`).
- The playground's audio sentence (`HOW_IT_WORKS_AUDIO`) must change in #99's
  release together with the legal copy (noted on #99).
