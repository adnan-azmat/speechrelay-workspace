# Handoff

Last updated: **2026-09-21**

## Maintenance contract

Every session must leave this file true. Every session rewrites this file from measurements made at the named SHAs. It
keeps the next tasks, the measured baseline, pending owner questions and live
holds; owner decisions belong in `dicon_serve/docs/DECISIONS.md`, standing rules
in `docs/STANDING.md`, and lessons in `docs/LESSONS.md`.

## Baseline — measured 2026-09-21

- `dicon_serve` `3d495b4` — docs-only: two owner-decision entries in
  `docs/DECISIONS.md` (the review plan and its outcome). Clean receipt and valid
  manifest; no code file changed. The last full core-environment suite, at
  `0be951a`, passed 784 tests with 13 skips.
- `speechrelay-www` `0c57367` — unchanged this session. 174 passed (19 files);
  format, lint, typecheck, build, doctor, text hygiene and supplier pin checks
  pass; CI and Dependency audit green.
- `speechrelay-control` `1647244` — 348 passed (40 files); format, lint,
  typecheck, placeholder build, text hygiene and clean receipt pass; CI and the
  Dependency audit green. Two pushes this session: `6da04e8` (session detail
  page, #172) and `1647244` (usage-page fix, #191). Deployed
  `speechrelay-app` serves `/dashboard/sessions/[sessionId]`; `/api/health`
  reports `schema.state: level` with 14 expected and applied. Storage is off
  under #107.
- `speechrelay-play` `5e3f3e9` — unchanged this session. 200 passed (18 files),
  38 Chromium e2e passed; all receipt checks pass; CI and Dependency audit
  green.
- `speechrelay-docs` `240dd11` — unchanged this session. 125 passed (16 files);
  all five receipt checks pass.
- `speechrelay-status` `7040400` — unchanged this session. 84 passed (9 files);
  all five receipt checks pass.
- Workspace: 32 passed at this handoff with
  `/home3/adnan/conda-envs/dicon-cpu/bin/python -m pytest tests -q`.
  `workspace_doctor.py --probe-github` reports all six repositories clean,
  their doctors green and CI success on their default branches.

## This session

**#172 is implemented and pushed at control `6da04e8`.** A stored session has a
page at `/dashboard/sessions/[sessionId]`, reached from the history row's
timestamp: source, plain-word mode, duration, start and end in the reader's
zone, retention and transcript status, an in-page audio player when an audio
object exists, honest absent-audio and absent-transcript copy, and a
storage-off view that claims nothing is kept. 346 tests and all gates passed;
Chromium review of a seeded signed-in session at 375, 768 and 1440px found the
local zone named, no overflow, a 3px focus ring and static reduced motion.

**The owner ran the signed-in review in this session.** Results, all recorded
on the issues and in `dicon_serve/docs/DECISIONS.md`:

- **#191 closed.** Live: the sessions unavailable copy and the usage period and
  as-of time. The review exposed a defect — an always-rendered empty
  "Unattributed" group showed "0 of 0 seconds consumed (0% used)" and sums
  printed float noise. Fixed at control `1647244` (a group renders only with a
  key; seconds show one decimal) and re-verified live.
- **#157 closed, one residual.** The revoke confirmation with its named
  keyboard path, Cancel, Escape and focus return, and the double-submit guard
  (exactly one request from two clicks) were verified in Chromium; the usage
  heading order and the closed API notice live. The issuance-path
  accessibility criteria cannot be exercised while API access is closed under
  #190.
- **#172, #108 and #132 stay in review under #107.** The direct session-detail
  URL and the sessions list show the unavailable copy; the retention save was
  verified as a live signed-in mutation. Full session pages, history states
  and the session-delete and playground-start legs need a stored session.

## Next session

`speechrelay-docs` protocol accuracy, three related tasks that touch the same
content modules and `tests/protocol-parity.test.ts`, so they run together. All
transcribe `dicon_serve/docs/API.md` and the pinned contract; invent no code,
field or number. The repository's `AGENTS.md` and checks govern.

1. **#127 — stream close codes and the drain notice.** Add the close-code table
   (`1000`, `1001`/`server draining`, `4400`, `1013`, and `1006` as the absence
   of a frame) and explain `drain.notice`, cross-referencing the resume codes.
2. **#133 — the two-request session creation path.** Document
   `POST /v1/sessions` and its response, the retryable `503`, and the worker
   affinity constraint, keeping `/v1/stream` the documented production path.
3. **#140 — the full error code set and the envelope.** Show the `code`,
   `message`, `retryable` envelope and list every `public_error_codes` entry
   with its surface, leaving any row whose meaning cannot be established for a
   follow-up rather than guessing. Stop presenting the limits page's seven as
   complete.

If docs is blocked, the fallback is **#138 then #173** in
`speechrelay-control` (sign-in and first-run copy, then key actions in the
inventory row).

## Pending owner question

None. The review that was pending ran this session.

## Live holds

- #107 remains held by the owner. Production schema is level with code, but
  storage is not enabled and `store_content` still refuses it.
- #172, #108 and #132 are implemented and pushed and remain in review until
  storage is live enough to produce a stored session; #172's full detail view,
  #108's history states, and #132's session-delete and playground-start legs
  each need one.
- #157 is closed. Its issuance-path accessibility pass (one-time token
  announcement, double-issue guard) is a residual to run when API access opens
  under #190; it was not performed because issuance is intentionally closed.
- #191 and #159 are closed after local, CI, live and browser verification.
- #201 remains in review until a Finish flow is run against a running fleet;
  do not start the fleet solely for that check. #196 remains research-only.
- #137 remains open until the first scheduled Dependency audit run appears.
