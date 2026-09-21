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
- `speechrelay-play` `5e3f3e9` — unchanged this session. 200 passed (18 files),
  38 Chromium e2e passed; all receipt checks pass; CI and Dependency audit
  green.
- `speechrelay-docs` `37581f4` — two commits this session: `739121f` (#127,
  #133, #140) and `37581f4` (the transcription-pinning trap in `AGENTS.md`). 128
  passed (16 files); format:check, lint, typecheck, build, doctor and
  text-hygiene pass; the receipt at `37581f4` records all five checks. CI and
  the Dependency audit are green at both SHAs. Both pushed; docs auto-deploys to
  `docs.speechrelay.online`.
- `speechrelay-status` `7040400` — unchanged this session. 84 passed (9 files);
  all five receipt checks pass.
- Workspace: 32 passed at this handoff with
  `/home3/adnan/conda-envs/dicon-cpu/bin/python -m pytest tests -q`.
  `workspace_doctor.py --probe-github` reports all six repositories clean, their
  doctors green and CI success on their default branches.

## This session

**#127, #133 and #140 are implemented and pushed at docs `739121f`; all three
are `status:review`.** Documentation-only, transcribed from
`dicon_serve/docs/API.md` and the pinned `public_error_codes`, with no invented
protocol, code or number.

- **#127 — close codes and the drain notice.** `streaming.ts` now lists `1000`
  (normal completion), `1001` with reason `server draining` (terminal event in an
  intentional drain), `4400` or `1013` when retryable (protocol/validation
  failure), and `1006` as the absence of a close frame. `drain.notice` is
  explained where it is listed and the resume refusal codes are cross-referenced,
  not duplicated. `quickstart.ts` names `1000` as the happy-path close.
- **#133 — the two-request path.** `streaming.ts` documents `POST /v1/sessions`,
  its `audio_format` and `client_request_id` fields, `websocket_url`, the
  retryable `503` and the worker-affinity constraint, with `/v1/stream` kept as
  the production path.
- **#140 — the full error set and envelope.** `errors.ts` shows the stream and
  HTTP error envelope (`code`, `message`, `retryable`, with `retryable` on the
  wire authoritative) and lists all eighteen `public_error_codes` grouped by
  surface; `limits.ts` stops presenting its seven as the complete set.
- `37581f4` records in docs `AGENTS.md` that the contract is not vendored here,
  so `public_error_codes` is pinned by transcription in
  `tests/protocol-parity.test.ts` with the supplier revision.

**Falsification, each run and reverted.** #127: `1001`→`1002`, `server draining`
→`server closing`, and removing "no close frame" each failed the parity test.
#133: `websocket_url`→`websocket_uri`, `sample_rate`→`sampleRate`, and dropping
`retryable` before `503` each failed it; the built `streaming.html` contains
`POST /v1/sessions` twice and `websocket_url` twice. #140: renaming
`rate_limited` to a fake code and deleting the `projection_failed` entry each
failed the bidirectional set check. All checks then passed on the clean tree.

## Next session

`speechrelay-play` P1 performance, two related tasks on the same main-thread hot
path and the same files (`src/app/playground.tsx`, `src/lib/audio.ts`,
`src/lib/session.ts`, `src/lib/transcript.ts` and their tests). The two issues
explicitly complement each other: #148 names "the same main thread as the React
transcript re-render described in the transcript issue", and #142 names the
resampling work. No new runtime dependency; the wire format to the worker must
stay byte-identical. The repository's `AGENTS.md` and checks govern. No owner
input needed.

1. **#142 — bound the playground transcript model.** Make appending a partial
   O(appended words), batch the per-partial state updates, memoise the committed
   lane text, and bound the committed text in the DOM while
   `serializeTranscript` still returns the complete transcript. Falsified by a
   synthetic 3,000-partial test whose per-partial cost does not grow.
2. **#148 — take the audio capture path off the allocation treadmill.** Coalesce
   worklet quanta, transfer instead of copy across the worklet boundary, reuse
   typed-array output in `PcmResampler.push`, and hold pending audio in an
   amortised-append structure. Falsified by asserting byte-identical PCM to the
   current implementation and bounded growth across backlog sizes.

If `speechrelay-play` is blocked, the safe fallback is **#153 then #181** in
`speechrelay-docs` (link the waitlist, and link the topic map and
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
