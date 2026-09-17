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

Revisions at the end of the session, each with CI green (every job's steps
checked as run, not only the badge):

- `dicon_serve` `7fbe4e6` — only `docs/DECISIONS.md` changed; check receipt
  written, text hygiene and governance tests pass (17 passed). The fast tier
  last counted 784 passed, 13 skipped at `ddd81f2`.
- `speechrelay-www` `97bb9cb` — only `AGENTS.md` changed; receipt written, all
  five checks pass (test 109, counted at `914fb79`).
- `speechrelay-control` `b405ac5` — unchanged; test 285 (counted at `cf6d629`).
- `speechrelay-play` `eacea02` — format, lint, typecheck, test (181), build
  pass; Chromium e2e 31 passed locally and in CI at `786ec77` (later commits
  change only `AGENTS.md`). Receipt written at `eacea02`, all five checks pass.
- `speechrelay-docs` `02b41c4` — unchanged; test 119.
- `speechrelay-status` `7c64d14` — unchanged; test 79.
- Live, verified with `curl` on the deployed playground bundle: "Clear
  transcript and start over", "Jump to latest words", "(last word still being
  transcribed)" and "Transcript download started" are all present.
- Workspace tests (`python -m pytest tests -q`): 29 passed; the workspace doctor
  with `--probe-github` reports overall ok, with #163, #123 and #171 open.
- Open `status:ready` issues in the queue: 48 (38 last session, plus #171–#182
  and #183 filed, minus #146, #161 and #165).

## Last session

The playground transcript and results area (all `speechrelay-play`):
- **#146** (closed, `f7d29d7`): every terminal state that has text labels its
  action "Clear transcript and start over"; states with no text keep "Try
  again".
- **#161** (review, `4c40891`): a "Transcript" h2, one-based speaker h3s,
  screen-reader text for the in-flight word and the missed-words note, announced
  copy and download results, and the same marks in exported text. Waits for a
  real screen-reader pass; only Playwright role queries were used.
- **#165** (closed, `786ec77`): one conversation in turn order, per-speaker
  colour, shape and name, a legend, a bounded scroll area that follows only
  while at the end with "Jump to latest words", a 62ch measure, no rewrite of
  settled words, reduced motion respected. Reviewed in screenshots at 375, 768
  and 1440px.

At the owner's request, a design and UX audit ran on Codex `gpt-5.6-luna`
(read-only; no network in its sandbox, three sub-agents before its thread limit).
Its findings were checked against the code and filed as #171–#182. The owner
then allowed a self-hosted open-licence typeface and chose the account journey
as the next focus (DECISIONS: "2026-09-18 — A self-hosted open-licence typeface
is allowed; the account journey goes first").

## Owner action awaited: signed-in click-through (#129, #170, #130, #164)

Asked again at the end of this session: not run yet, kept pending. In a normal
browser profile with a real microphone, starting signed out of
`app.speechrelay.online`:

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
8. (#164, fleet running) Start a session and speak: the level bars move and
   "Hearing sound" shows. Mute the microphone in the system: within a few
   seconds the page says no sound is reaching SpeechRelay. Press "Finish
   session".
9. (#164) Reset the site's microphone permission, start again and deny the
   prompt: expect "Microphone permission was not given" with how to allow it.

10. (#161, #165, optional) With a screen reader on, start a session and speak:
    words are not read out as they arrive; heading navigation moves between
    "Speaker 1" and "Speaker 2" turns; pressing "Copy transcript" is announced.

If every step matches, the next session closes #129, #170, #130 and #164 on
that result, and #161 on step 10. If any step does not match, fixing it comes
before the tasks below. #154 can close on a signed-in check that a refused attempt stops
counting once its token has expired; it can ride on this click-through or on
#107's verification.

## Next session

The sign-in to dashboard to sign-out journey in `speechrelay-control`, the
owner's chosen focus. Read control's `AGENTS.md` and `docs/TRAPS.md` first. In
this order, one commit each:

1. **#163**: a branded sign-in page (custom Auth.js `pages.signIn` and
   `pages.error`), local inline-SVG provider icons only, and the signed-out
   `src/app/page.tsx`. Every sign-in link keeps an explicit `callbackUrl`.
   #125's CSP must allow whatever this page loads, which is nothing
   third-party.
2. **#123**: the dashboard page shell, working organization and project
   switchers, and room for the tables.
3. **#171**: an account menu showing display name and provider (no email), a
   settings area (retention, content erasure), and sign-out on every dashboard
   page, landing on the #163 sign-in page with a signed-out message. Sign-out
   redirects only through `allowedRedirect`, and the session cookie stays
   host-only. Run the security reviewer.
4. **#183**: self-serve account deletion in that settings area, following the
   ledger and blob-before-grant rules in DECISIONS ("Account deletion keeps the
   anti-abuse ledger"). Large and security-sensitive: if the session runs out,
   leave it `status:ready` for the next one rather than landing it half-done.
   No production migration without the owner's authorization.

Signed-in screens are verified with e2e fixtures first; the owner checks the
live signed-in flow from a short script (DECISIONS 2026-09-17). Pushing control
deploys `app.speechrelay.online`.

Also close **#137** once its first scheduled "Dependency audit" run appears
(due Monday 2026-09-21 06:17 UTC) in all five Actions tabs.

Safe alternate if one is blocked: #138 (signed-out and first-run copy), which
shares `src/app/page.tsx` with #163; do it straight after #163.

The session after that: #168 (design principles, updated for the typeface
decision), then two or three identity directions for #166 (palette, typeface,
wordmark) shown to the owner as screenshots for a pick.

## Pending owner questions

None. Asked and answered on 2026-09-18: sign-out destination, account-menu
identity, and account deletion now (DECISIONS). The signed-in click-through
above was confirmed not run yet; it is an owner action, not a question.

## Live holds

- The owner holds #107 until further notice. Production Neon has applied
  control migrations up to `0006`; `0007`–`0012` wait for #107 and need the
  owner's authorization.
- In review, not to be re-implemented: #35, #43, #108, #137, #129, #170, #130,
  #154, #164, #161.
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
- #142, #148, #174, #175 and #176 share `speechrelay-play/src/app/playground.tsx`;
  #142 now bounds the `{ speakers, turns }` model from #165 and must keep
  `conversation()` and the no-rewrite test. #148 rewrites the worklet message
  handler that feeds #164's level meter (`peakRef`), so keep the meter reading
  every frame.
- #171, #172 and #173 follow #123 in `speechrelay-control`'s dashboard;
  #172 (history detail) also waits on #99/#107 for real stored sessions.
- #177 (legal links in every footer) and #179 (header grouping and mobile menu)
  edit the shared chrome in `speechrelay-www/src/design/`, so they belong with
  the design group; #178 (homepage example) follows #115. #120 owns
  `globals.css` tokens and the blanket button rule; #164 added `.secondary`
  in `page.module.css`, which #120 should fold into tokens. #163 and #138
  share control's signed-out `src/app/page.tsx`; every sign-in link there must keep an explicit
  `callbackUrl` (control `docs/TRAPS.md`).
- The playground's audio sentence (`HOW_IT_WORKS_AUDIO`) must change in #99's
  release together with the legal copy (noted on #99).
