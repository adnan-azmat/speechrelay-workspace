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

- `dicon_serve` `997050b` — unchanged this session; only `docs/API.md` and
  `docs/DECISIONS.md` changed since the fast tier last counted 784 passed,
  13 skipped at `ddd81f2`; CI fast tier, governance and deploy-asset jobs green.
- `speechrelay-www` `914fb79` — unchanged; format, lint, typecheck, test (109),
  build, text hygiene pass.
- `speechrelay-control` `b405ac5` — unchanged; format, lint, typecheck, test
  (285), build pass (tests counted at `cf6d629`).
- `speechrelay-play` `1a01c66` — format, lint, typecheck, test (171), build
  pass; Chromium e2e 23 passed locally and in CI (tests counted at `43ffcbd`;
  `1a01c66` adds only `AGENTS.md` traps). Check receipt written at `1a01c66`,
  all five checks pass.
- `speechrelay-docs` `02b41c4` — unchanged; format, lint, typecheck, test
  (119), build, text hygiene pass.
- `speechrelay-status` `7c64d14` — unchanged; same five checks passed (test 79).
- Live, verified with `curl`: the playground HTML has one `<main>` and one
  `role="status"`; its visible text contains none of idle, streaming,
  finishing, partials, candidate, admitted, suppressed or worker; the live
  bundle carries the microphone failure messages, the silence message and
  "Stop without final transcript", and no longer "Microphone access was not
  available".
- Workspace tests (`python -m pytest tests -q`): 29 passed; the workspace doctor
  with `--probe-github` reports overall ok, with #146, #161 and #165 open.
- Open `status:ready` issues in the queue: 38.

## Last session

Playground states a visitor can read and hear (all `speechrelay-play`):
- **#147** (closed): plain sentences for the status line, delay line, empty
  state, gap marker and lane statuses; Start keeps its name (`ebad7ce`).
- **#119** (closed): one `main`; an always-mounted `role="status"` line; result
  cards take focus after a visitor's action, "Try again" returns focus to
  Start; lanes stay outside the live region (`1fa70a0`). After the skip link,
  Tab reaches the account links before Start.
- **#164** (review): a ten-step level meter from the worklet's real amplitude,
  a silence message after five seconds, reduced-motion fallback to words,
  separate getUserMedia and audio-processing failures, filled Start/Finish with
  outlined secondary actions, "Stop without final transcript" (`43ffcbd`).
  Verified with Chromium's fake device and a silent stream only; needs the
  real-microphone steps below.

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

If every step matches, the next session closes #129, #170, #130 and #164 on
that result. If any step does not match, fixing it comes before the tasks
below. #154 can close on a signed-in check that a refused attempt stops
counting once its token has expired; it can ride on this click-through or on
#107's verification.

## Next session

The transcript and results area of the playground. All three edit
`speechrelay-play/src/app/playground.tsx` (the `Lane` component and results
region) and `page.module.css`, so do them in this order, one commit each:

1. **#146**: "Try again" after a failed session must not silently destroy the
   transcript the visitor already has (`reset`, `retry`, the `State` call
   sites). Keep #154's refusal cap (`MAX_REFUSED_PRESSES`) and #119's focus
   moves; the recovery tests and `e2e/accessibility.spec.ts` pin both.
2. **#161**: name the transcript lanes for assistive technology and announce
   copy and download results. Announce through the existing `role="status"`
   line or a result note, never by putting lane text in a live region.
3. **#165**: make the live transcript readable: turn order, speaker identity,
   settled versus in-flight text, scroll. `serializeTranscript` output must
   stay at least as useful. Stay out of `globals.css` token work (#120).

The playground unit tests index hooks by call order (play `AGENTS.md` trap):
add new hooks after the existing ones. #168 (design principles) has not landed;
its drafted text in the issue body is the review standard.

Also close **#137** once its first scheduled "Dependency audit" run appears
(due Monday 2026-09-21 06:17 UTC) in all five Actions tabs; before then leave it
in review.

Safe alternate if one is blocked: #142 (bound the transcript model), also in
`playground.tsx` and `src/lib/transcript.ts`; do it after #165 if both run.

## Pending owner questions

None. The signed-in click-through above is an owner action, not a question.

## Live holds

- The owner holds #107 until further notice. Production Neon has applied
  control migrations up to `0006`; `0007`–`0012` wait for #107 and need the
  owner's authorization.
- In review, not to be re-implemented: #35, #43, #108, #137, #129, #170, #130,
  #154, #164.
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
- #146, #161, #165, #142 and #148 share `speechrelay-play/src/app/playground.tsx`;
  #148 also rewrites the worklet message handler that now feeds #164's level
  meter (`peakRef`), so keep the meter reading every frame. #120 owns
  `globals.css` tokens and the blanket button rule; #164 added `.secondary`
  in `page.module.css`, which #120 should fold into tokens. #163 and #138
  share control's signed-out `src/app/page.tsx`; every sign-in link there must keep an explicit
  `callbackUrl` (control `docs/TRAPS.md`).
- The playground's audio sentence (`HOW_IT_WORKS_AUDIO`) must change in #99's
  release together with the legal copy (noted on #99).
