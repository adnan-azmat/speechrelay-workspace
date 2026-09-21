# Handoff

Last updated: **2026-09-21**

## Maintenance contract

Every session must leave this file true. Every session rewrites this file from measurements made at the named SHAs. It
keeps the next tasks, the measured baseline, pending owner questions and live
holds; owner decisions belong in `dicon_serve/docs/DECISIONS.md`, standing rules
in `docs/STANDING.md`, and lessons in `docs/LESSONS.md`.

## Baseline — measured 2026-09-21

- `dicon_serve` `3d495b4` — unchanged this session. Docs-only: two
  owner-decision entries in `docs/DECISIONS.md`. Clean receipt and valid
  manifest; the last full core-environment suite, at `0be951a`, passed 784 tests
  with 13 skips.
- `speechrelay-www` `0c57367` — unchanged this session. 174 passed (19 files);
  all five receipt checks pass; CI and Dependency audit green.
- `speechrelay-control` `1647244` — unchanged this session. 348 passed (40
  files); all five receipt checks pass; CI and the Dependency audit green.
  Deployed `speechrelay-app` serves `/dashboard/sessions/[sessionId]`;
  `/api/health` reports the schema level. Storage is off under #107.
- `speechrelay-play` `9ebef24` — two commits this session: `a9bd923` (#142 and
  #148 together) and `9ebef24` (the capture-block and memo-cache traps in
  `AGENTS.md`). 209 passed (18 files), 38 Chromium e2e passed; all five receipt
  checks pass at `9ebef24`; CI and the Dependency audit green. Pushed to `main`,
  so `play.speechrelay.online` auto-deploys these commits.
- `speechrelay-docs` `37581f4` — unchanged this session. 128 passed (16 files);
  format:check, lint, typecheck, build, doctor and text-hygiene pass; the
  receipt at `37581f4` records all five checks. CI and the Dependency audit are
  green. Auto-deploys to `docs.speechrelay.online`.
- `speechrelay-status` `7040400` — unchanged this session. 84 passed (9 files);
  all five receipt checks pass.
- Workspace: 32 passed at this handoff with
  `/home3/adnan/conda-envs/dicon-cpu/bin/python -m pytest tests -q`.
  `workspace_doctor.py --probe-github` reports all six repositories clean, their
  doctors green and CI success on their default branches.

## This session

**#142 and #148 are implemented, pushed and `status:review` at play `a9bd923`**
(with the two traps recorded in `AGENTS.md` at `9ebef24`). They are one commit
because they were deliberately grouped on the same main-thread hot path and the
same files.

- **#142 — bound the transcript model.** `src/lib/transcript.ts` holds committed
  words in a chunked `WordBuffer`; appending a partial shares every earlier
  chunk, so it costs `O(appended)`. `visibleConversation` reads only a 1500-word
  tail and the page says earlier words are trimmed; `serializeTranscript` still
  reads the complete transcript. In `src/app/playground.tsx` a partial updates
  transcript and lag in one state change, each `Turn` is `memo`-ised, and
  per-turn words are cached against the turn object so a new word re-renders
  only that turn.
- **#148 — take capture off the allocation treadmill.** The worklet coalesces
  128-frame quanta into ~80 ms blocks and transfers them (about a dozen
  main-thread wake-ups a second instead of ~375; the block is shorter than the
  100 ms level-meter tick so the meter still sees sound). A flush handshake
  sends the tail before `stream.end`. `PcmResampler.push` interpolates from
  carry and input into a per-call `Int16Array` and reuses its carry. Pending
  audio is `PendingAudio`, a chunk list that never copies the backlog.

**Falsification, each run and reverted.** #142: making `WordBuffer.append` copy
the whole backlog failed the new append-cost test — last-200 partials 132 ms
against a 26 ms budget. #148: dropping the interpolation in `push` failed the
60 s 48 kHz byte-identical reference test; making `PendingAudio.append` copy the
frame failed the new no-copy test. All checks then passed on the clean tree.

**Residual for review.** #142's "earlier words are trimmed" notice appears only
after ~1500 words and has not been seen in a screenshot at 375/768/1440 in a
real long session; that is the one acceptance path not yet eyeballed.

## Next session

The four front ends' **response and build policy**, three related issues that
all touch `next.config.ts` (and, for #162, `scripts/` and `package.json`) and
none of which touch `src/design/`. Land each change in `speechrelay-www` first,
then mirror it to control, play and docs. No owner input needed.

1. **#125 — security response headers and a real CSP on all four front ends.**
   `X-Content-Type-Options`, `Referrer-Policy`, a `Permissions-Policy` that
   denies what each site does not use, a per-site CSP with `frame-ancestors
   'none'` (play's `connect-src` must allow its worker WebSocket origin and the
   app origin), and explicit HSTS with `includeSubDomains`. No `'unsafe-eval'`
   and no blanket `'unsafe-inline'` for scripts; if no nonce pipeline is in
   place, ship `Content-Security-Policy-Report-Only` and say so. Do not submit
   HSTS `preload`.
2. **#160 — cache static documents and set `outputFileTracingRoot`.** A
   `Cache-Control` that permits browser reuse with background revalidation for
   prerendered routes, while `speechrelay-control`'s authenticated and `/api/*`
   responses stay `private, no-store` and hashed `/_next/static/*` keeps its
   immutable caching. Same `next.config.ts` `headers()` block as #125.
3. **#162 — a first-load JavaScript budget check.** A dependency-free Node
   script that reads `.next/` after `pnpm build`, reports per-route raw and
   gzipped JavaScript and fails on a committed per-repo budget; seed it from the
   measured figures in the issue and add it to each repo's check list.

If the response-policy cluster is blocked, the safe fallback is the docs link
cluster **#153 then #181** (link the waitlist, and link the topic map and
cross-references), which introduce the missing link form in the content model
together.

## Pending owner question

None. No owner input needed for the next session.

## Live holds

- #107 remains held by the owner. Production schema is level with code, but
  storage is not enabled and `store_content` still refuses it.
- #172, #108 and #132 are implemented and pushed and remain in review until
  storage is live enough to produce a stored session; #172's full detail view,
  #108's history states, and #132's session-delete and playground-start legs
  each need one.
- #157 is closed. Its issuance-path accessibility pass (one-time token
  announcement, double-issue guard) is a residual to run when API access opens
  under #190.
- #191 and #159 are closed after local, CI, live and browser verification.
- #201 remains in review until a Finish flow is run against a running fleet; do
  not start the fleet solely for that check. #196 remains research-only.
- #137 remains open until the first scheduled Dependency audit run appears.
- #127, #133 and #140 are deployed at docs `739121f` and `status:review`; they
  close after the owner eyeballs `/streaming`, `/quickstart`, `/errors` and
  `/limits`.
- #142 and #148 are deployed at play `9ebef24` and `status:review`; #142's
  trimmed-text notice still needs a screenshot in a real long session at 375,
  768 and 1440px.
