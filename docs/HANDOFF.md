# Handoff

Last updated: **2026-10-05** (UTC; session 35). The session delivered core
#288 (content delete retries) and #289 (HEAT4 run instructions), and docs
#317 (ledes render inline code; pushed, **not yet deployed**, see below).
#263 waited for its date. Filed #318.

## Maintenance contract

Every session must leave this file true. Rewrite from measurements at the named
SHAs. Keep next tasks, baseline, pending questions and live holds here; decisions
belong in `dicon_serve/docs/DECISIONS.md`, standing rules in `docs/STANDING.md`,
lessons in `docs/LESSONS.md`, and live task status in GitHub.

## Baseline and current working trees

All six product checkouts are clean on `main` and level with GitHub.

| Repository | HEAD | Evidence |
| --- | --- | --- |
| dicon_serve | `d21b50c` | fast tier 896 passed / 16 skipped, ruff, format, hygiene, governance 17/17, deploy assets 65; receipt written (governance `unknown` from the doctor's 10 s cap under load 19); CI green on `a2af735` and `06c7c87` |
| speechrelay-control | `d8bbcb4` | unchanged; CI green |
| speechrelay-play | `d0c05a4` | unchanged; CI green |
| speechrelay-www | `ea1b31e` | unchanged; CI green |
| speechrelay-docs | `9a3dcf1` | vitest 209/209, lint, typecheck, format, build, check-bundle; receipt written; CI green; **not deployed** |
| speechrelay-status | `21b711e` | unchanged |

**What changed this session (each pushed)**

- **#288 (dicon_serve `a2af735`, closed):** deletion still removes the
  manifest first (control's sync-on-view reads a manifest as a whole
  recording); a selected `content delete` now also removes leaves left with
  no manifest at the selected `<tier>/<owner>/<session>`. A scan ignores them.
  Security review run as a distinct pass, no finding.
- **#289 (dicon_serve `06c7c87`, closed):** README, `compose.yaml`, the
  docker examples and `docs/CONFIGURATION.md` start HEAT4 (one session per
  worker) and name the `dicon` rollback; `tests/test_run_instructions.py`
  builds the real config from them. The old-engine harnesses are #318.
- **#317 (speechrelay-docs `9a3dcf1`, status:review):** ledes go through
  `rich()`; a test over every page refuses a backtick. Local evidence:
  [lede-317](planning/2026-10-05/lede-317/README.md). **Vercel created no
  deployment for this push**; the owner chose a one-off `vercel deploy
  --prod` of it (DECISIONS 2026-10-05, dicon_serve `d21b50c`), which the
  agent's permission layer refused, so the owner runs it.
- Nothing built or deployed to Azure; no fleet window, no live account
  session. Fleet image is still **cuy** (core `6d31920`, deployment
  `sr278-cuy`; AZURE_VALIDATION §45).

## Next session

Size: medium, four tasks, owner-free. First, check #317: if
`curl -s https://docs.speechrelay.online/streaming` shows
`receive on <code>/v1/stream</code>`, close #317 with that line; if not,
leave it in review and say so (do not deploy by CLI yourself).

1. **#293 (P3, www): bound the waitlist submission.** Deadline on the fetch
   and the error body, single flight, input kept, an unknown result never
   reported as a failed signup. Fixture routes only, never a real signup.
   Read www `AGENTS.md` and the `speechrelay-ui` skill; 375/768/1440 and
   keyboard evidence.
2. **#304 (P3, www): the recorded example beside the homepage introduction
   on wide screens.** Same repository, push www once after both tasks if they
   finish together. Before/after screenshots and zoom; reading order kept.
3. **#318 (P3, core): old-engine harnesses set `DICON_ASR_ENGINE=dicon`.**
   Model-free config test like `tests/test_run_instructions.py`; no benchmark
   on the login node.
4. **#263 (core, read-only): observe the blob-version cleanup — only on or
   after 2026-10-07.** List the `content` container with versions, record
   counts only, confirm no previous version of a blob deleted more than ten
   days earlier remains. Before 2026-10-07, leave it blocked and say so.

**Safe alternate:** none ready besides #313 (cookieless statistics,
owner-approved with its privacy sentence), which is big and cross-repo; give
it a session of its own.

## Pending owner questions

No owner question is open. One owner action is pending: run the approved
one-off production deploy of speechrelay-docs `9a3dcf1` (#317; DECISIONS
2026-10-05). The next session's four tasks do not depend on it.

- Reminder every session: **#93 is parked** until the owner chooses the live
  traffic operating model. This session granted no exposure.
- Payments and the merchant of record (#71) stay decided-later.

## Live holds and prior-session evidence

- #263: observe blob-version cleanup **from 2026-10-07**.
- #317: production docs wait for the owner's one-off CLI deploy of `9a3dcf1`.
- #264: per-key concurrency across worker VMs cannot be verified on one VM.
- #280: matched quality and all-eight identity evidence wait on the existing
  corpus and margin decision. No benchmark or model work ran here.
- #248: hosted observability stays cost-blocked; #41's free monitor stays.
- #9/#91: subscription and commercial hosting holds are unchanged.
- #217's projection fence stays authoritative; never roll control back before
  its fence deployment.
- No Neon grant is open.
- Still without live evidence: session 29's Stop export and Finish timeout,
  session 30's stalled history load, session 32's returning speaker's open
  word and a session paused past 1500 words; the history-off result and an
  empty Recordings list. The next fleet window can watch them with the test
  login and needs no new grant. Never delete production content for it.
- Untracked September 28 efficiency and September 30 ingress/idle artifacts
  predate these audits and stay unstaged. `planning/2026-10-04/usage-305/screenshots/`
  is a superseded first capture; it stays unstaged and can be deleted by
  hand. Old lane worktrees under `../SpeechRelay-lanes/` (issues 206–213)
  are detached at control `3b1ba2e` and unused.

## Durable audit records

- [Production audit](planning/2026-10-04/production-audit/README.md): #281–#294.
- [Playground follow-up](planning/2026-10-04/playground-audit/README.md):
  #295–#299; [visual critique](planning/2026-10-04/playground-audit/visual/README.md):
  #300–#304.
- [Additional product/website evaluation](planning/2026-10-04/additional-evaluation/README.md):
  #305–#312.
- [Structural UI delivery](planning/2026-10-04/structural-ui/README.md):
  #314–#316, delivered in session 33.
- [Earlier product audit](PRODUCT_AUDIT_2026-09-22.md),
  [roadmap](PRODUCT_ROADMAP.md).
