# Handoff

Last updated: **2026-09-21**

## Maintenance contract

Every session must leave this file true. Every session rewrites this file from measurements made at the named SHAs. It
keeps the next tasks, the measured baseline, pending owner questions and live
holds; owner decisions belong in `dicon_serve/docs/DECISIONS.md`, standing rules
in `docs/STANDING.md`, and lessons in `docs/LESSONS.md`.

## Baseline — measured 2026-09-21

- `dicon_serve` `4581dd8` — docs-only: this session's owner-decision entry in
  `docs/DECISIONS.md`. Clean receipt (governance tests and text hygiene both
  pass) and valid manifest. No code file changed; the last full core-environment
  suite, at `0be951a`, passed 784 tests with 13 skips.
- `speechrelay-www` `0c57367` — unchanged this session. 174 passed (19 files);
  format, lint, typecheck, build, doctor, text hygiene and supplier pin checks
  pass; CI and Dependency audit green.
- `speechrelay-control` `6da04e8` — the session's only changed repository.
  346 passed (40 files); format, lint, typecheck, placeholder build, text
  hygiene and the clean-checkout receipt pass. CI and the Dependency audit are
  green for this SHA. The deployed `speechrelay-app` serves the new
  `/dashboard/sessions/[sessionId]` route: unauthenticated it returns 307 to
  `/`, while a missing dashboard path returns 404; `/api/health` reports
  `schema.state: level` with 14 expected and applied. #159 is closed at
  `bbd14ef`. Storage remains off under #107, so the detail page shows the
  "not available yet" copy in production.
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

**#172 is implemented, pushed and in review at control `6da04e8`.** A stored
session now has its own page at `/dashboard/sessions/[sessionId]`, reached from
the history row's timestamp. It shows the source (playground or the project
name), the mode in plain words, duration, start and end in the reader's own
time zone, retention and transcript status, an in-page audio player when an
audio object is present, and honest copy when there is no audio or no
transcript. The list's mode column now reads "Overlapping speech" instead of
`mt_asr`. A new `SessionDetailView` carries only safe fields; the blob path and
key id stay in the database, and the shared `transcriptText` helper is used by
both the download route and the detail loader. A server-rendered time is a
client island so the reader's zone is used, not the server's.

Verification: 346 tests (7 new covering the loader's source, audio and
transcript resolution, foreign-and-unknown refusal, the rendered states and the
row link); format, lint, typecheck, placeholder build, text hygiene and clean
receipt; CI and the Dependency audit green. The detail view was reviewed in
Chromium against a real embedded Postgres with a seeded signed-in session at
375, 768 and 1440px: local zone named, no horizontal overflow, 3px focus ring,
and reduced motion static (0 animations). The signed-in production view is not
claimed because storage is off and no owner account was used. A security
review pass found the page reuses the existing ownership predicate, adds no new
public route, and uses parameterised queries only.

**The review holds were re-checked and remain.** #132, #157, #191 and #108 are
all implemented and pushed; each waits only on a signed-in browser review.
#132's deployed unauthenticated probes (missing and foreign origin refused
before auth) are still valid. #157 additionally needs an account with at least
two active API keys. No account was used and no storage was enabled.

**Owner answer recorded.** The owner chose to run the signed-in review next
session rather than start more implementation. The decision is in
`dicon_serve/docs/DECISIONS.md` at `dicon_serve` 4581dd8 and a note is on #157.

## Next session

Run the signed-in review. It is owner-driven: prepare a short, numbered script
(what to click, what to expect, what to note) and ask the owner to run it while
signed in. Do not open API access or storage for it, and never ask for or print
a credential. Evidence is a screenshot or a note per step at 375, 768 and
1440px. Work in this order, and close an issue only when its acceptance is
actually evidenced:

1. **#157 — key issuing and revocation accessibility.** Needs an account with at
   least two active keys. Verify the pending/success/failure announcements, the
   named revoke confirmation with Cancel and Escape, the one-time token with
   copy and a selectable fallback, and the h1-first usage-page ordering, with
   keyboard and screen reader.
2. **#191 / #108 — dashboard usage, history and retention states.** Confirm the
   empty and unavailable copy, the distinct sync, loading, failure and retention
   states, keyboard focus and reduced motion.
3. **#132 — the cross-origin state-change guard's signed-in journey.** Retention
   save, session delete, key revoke and a playground session start all still
   work from the app origin.
4. **#172 — the session detail page.** Open a session, check its facts, the
   audio player and downloads, the absent-audio and absent-transcript copy, and
   keyboard focus with reduced motion.

If the owner is not available to run the review, leave every hold as it is and
take the safe implementation alternate: **#138 then #173** in
`speechrelay-control` (sign-in and first-run copy, then key actions in the
inventory row). Neither is a substitute for the review; do not relabel a hold.

## Pending owner question

None. The owner chose the signed-in review. The review itself needs the owner's
participation, which this plan asks for directly.

## Live holds

- #107 remains held by the owner. Production schema is level with code, but
  storage is not enabled and `store_content` still refuses it.
- #132, #157, #191, #108 and #172 are implemented and pushed, and remain in
  review pending the signed-in review above. #157 also carries `needs-owner`
  until its review is done.
- #159, #183, #190, #175, #120, #178, #186, #126 and the #115/#184 set are
  closed after their local, CI, production and visual acceptance was verified.
- #201 remains in review until a Finish flow is run against a running fleet;
  do not start the fleet solely for that check. #196 remains research-only.
- #137 remains open until the first scheduled Dependency audit run appears.
