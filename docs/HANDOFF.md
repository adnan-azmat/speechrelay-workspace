# Handoff

Last updated: **2026-10-05** (UTC; session 34). The session delivered the
four handoff tasks: docs #307 (browser helper pacing), #308 (WAV quickstart
failure handling), #310 (docs spacing) and cross-repo #309 (English-only
statement), and filed #317.

## Maintenance contract

Every session must leave this file true. Rewrite from measurements at the named
SHAs. Keep next tasks, baseline, pending questions and live holds here; decisions
belong in `dicon_serve/docs/DECISIONS.md`, standing rules in `docs/STANDING.md`,
lessons in `docs/LESSONS.md`, and live task status in GitHub.

## Baseline and current working trees

All six product checkouts are clean on `main` and level with GitHub.

| Repository | HEAD | Evidence |
| --- | --- | --- |
| dicon_serve | `c0452e9` | unchanged; CI green |
| speechrelay-control | `d8bbcb4` | unchanged; CI green |
| speechrelay-play | `d0c05a4` | vitest 327/327, lint, typecheck, format, build, check-bundle 190.3/200 kB; Chromium e2e 79/79; receipt written; CI green |
| speechrelay-www | `ea1b31e` | vitest 250/250, lint, typecheck, format, build, check-bundle; receipt written; CI green |
| speechrelay-docs | `69d835d` | vitest 208/208, lint, typecheck, format, build, check-bundle; receipt written; CI green |
| speechrelay-status | `21b711e` | unchanged |

**What changed this session (each pushed; docs, www and play deployed by
Vercel and checked on production)**

- **#307 (speechrelay-docs `b182bce`):** `transcribePcm` splits any chunk
  into messages of at most one second and stays at most two seconds ahead of
  the audio's duration; `sendAudio` refuses more than 32000 samples.
- **#308 (speechrelay-docs `b507729`):** the WAV quickstart has one ending
  path: any failure stops the upload, prints one line and exits 1; waits of
  15 s for acceptance and 30 s for completion are stated as the script's own.
- **#310 (speechrelay-docs `1ba7cd0`):** the article grid's gap alone spaces
  blocks; Quickstart's first command moved from y902 to y726 at 375 px; no
  docs page scrolls sideways at 320 px. The commit message's "99-175px"
  figure is wrong; the measured table is in the evidence README.
- **#309 (speechrelay-www `ea1b31e`, speechrelay-play `d0c05a4`):** "English
  speech only." under the www playground action (home and pricing); "Speech is
  transcribed in English only." ends play's Prepare intro. Consent wording
  unchanged.
- Docs traps recorded (speechrelay-docs `69d835d`). Filed #317 (Streaming
  lede shows raw backticks).
- Evidence: [docs-307-310](planning/2026-10-05/docs-307-310/README.md),
  [english-309](planning/2026-10-05/english-309/README.md). All local or
  fixture; no fleet window, no live account session, nothing built or
  deployed to Azure. Fleet image is still **cuy** (core `6d31920`,
  deployment `sr278-cuy`; AZURE_VALIDATION §45).

## Next session

Size: medium, four tasks, owner-free. Do them in order. #288, #289 and #263
are in dicon_serve (read its `AGENTS.md`; model work goes through Slurm,
never the login node); #317 is in speechrelay-docs (read its `AGENTS.md` and
the `speechrelay-ui` skill). Push each repository once per finished task.

1. **#288 (P2, core): keep `content delete` retryable after a partial blob
   failure.** The manifest is deleted first, so a retry that lists only
   manifests never finds the surviving transcript or audio. Reproduce the
   issue's in-memory probe as a failing test first; run the security
   reviewer (deletion of customer content).
2. **#289 (P2, core): align README's run commands and `compose.yaml` with
   HEAT4.** Both configure only the old dicon artifacts, and Compose sets
   four sessions per worker, which HEAT4 refuses. Test with the real
   `build_app_from_env`; no container build on the login node.
3. **#263 (core, read-only): observe the blob-version cleanup — only on or
   after 2026-10-07.** List the `content` container with versions, record
   counts only, confirm no previous version of a blob deleted more than ten
   days earlier remains. Before 2026-10-07, leave it blocked and say so.
4. **#317 (P3, docs): ledes show raw backticks.** Render or remove inline
   code in ledes, with a test over every page; screenshots of `/streaming`.

**Safe alternate:** #293 (www waitlist bounds) and #304 (homepage example on
wide screens). Remaining ready work: #288, #289, #293, #304, #313, #317.
#313 (cookieless statistics, owner-approved with its privacy sentence) is
big and cross-repo; give it a session of its own.

## Pending owner questions

No owner input needed for the next session.

- Reminder every session: **#93 is parked** until the owner chooses the live
  traffic operating model. This session granted no exposure.
- Payments and the merchant of record (#71) stay decided-later.

## Live holds and prior-session evidence

- #263: observe blob-version cleanup **from 2026-10-07**.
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
