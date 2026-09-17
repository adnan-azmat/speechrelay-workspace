# Archive

Superseded workflow documents, kept verbatim as evidence. Nothing here is a
current instruction; check any fact against the repositories before relying on
it.

| file | what it was |
|---|---|
| `SESSION_PROMPT-2026-09-17.md` | `dicon_serve/docs/SESSION_PROMPT.md` at `dicon_serve` `5b45602`, the session bootstrap before this repository existed |
| `AGENTIC_REPO_TRANSFORMATION_PROMPT.md` | the one-off agentic-infrastructure cleanup brief used before 2026-09-17 |

## Where the old session prompt's sections went

| heading (line) | destination(s) | note |
|---|---|---|
| Paste this same prompt every time (22) | workspace AGENTS.md / HANDOFF contract (written separately) | kickoff now names the workspace, not `dicon_serve` |
| Repeatable session cycle (49) | workspace AGENTS.md / HANDOFF contract (written separately) | container heading |
| Start and choose (51) | workspace AGENTS.md / HANDOFF contract (written separately) | 2–5 task rule also summarized in STANDING |
| Implement and verify (72) | workspace AGENTS.md / HANDOFF contract (written separately); `docs/STANDING.md` | push permission and its limits to STANDING |
| Resolve next-session questions before final handoff (85) | workspace AGENTS.md / HANDOFF contract (written separately) | |
| Persist the handoff and finish (114) | workspace AGENTS.md / HANDOFF contract (written separately) | |
| Current next-session navigation (145) | HANDOFF.md (written separately); `docs/STANDING.md` | landed work and holds to HANDOFF; owner-decision summaries to STANDING with DECISIONS headings |
| Traps learned in the #104–#111 sessions (284) | `scratch-traps/dicon_serve.md`, `scratch-traps/speechrelay-control.md`, `docs/LESSONS.md`, `docs/STANDING.md` | 26 items: 6 to dicon_serve, 12 to control (duplicates merged), 4 to LESSONS, 1 environment note; "deletion runs only when the user acts" dropped (fixed by #106); typed row helper dropped as minor |
| Traps learned in the #78 session (2026-09-16) (389) | `scratch-traps/dicon_serve.md` | all 6 still true; merged into 4 entries |
| Traps learned in the #112 diagnosis session (2026-09-16) (420) | `scratch-traps/dicon_serve.md`, `docs/STANDING.md` | 4 of 5 still true; wrong-lock split is a finding (§9h), not a trap |
| Traps learned in the docs/review session (2026-09-16) (446) | `scratch-traps/speechrelay-docs.md`, `scratch-traps/speechrelay-www.md`, `scratch-traps/speechrelay-control.md`, `scratch-traps/dicon_serve.md`, `docs/LESSONS.md` | all 6 still true; retention and receipt items merged with #104–#111 duplicates |
| Traps learned in the #32/#43 session (2026-09-16) (484) | `scratch-traps/speechrelay-www.md`, `scratch-traps/dicon_serve.md`, `docs/LESSONS.md`, `docs/STANDING.md` | 3 of 4 kept; draft-the-publish-job trap superseded by the proven run, trigger rule kept as a decision |
| Traps learned in the #35 docs-audit session (2026-09-16) (505) | `scratch-traps/speechrelay-docs.md` | all 4 still true; omission lesson merged into the API.md audit trap |
| Traps learned in the 2026-09-17 session (530) | `docs/LESSONS.md`, `docs/STANDING.md` | all 4 kept as 3 lessons and one correction (the recorded blocker was false) |
| Traps learned in the #43 activation session (2026-09-17, `dicon_serve` `c2dc37e`) (555) | `scratch-traps/dicon_serve.md` | 5 of 6 kept (OIDC and AcrPush merged); run-duration note dropped as minor |
| Start here: current plan and evidence (591) | HANDOFF.md (written separately); `docs/STANDING.md` | queue list to HANDOFF; launch decision and do-not-recreate list to STANDING |
| Baseline measured on 2026-09-17 (second session, #43 activation) (657) | HANDOFF.md (written separately); `docs/STANDING.md` | numbers to HANDOFF; run-doctor-from-own-directory and receipt-under-load to STANDING |
| Corrections that prevent repeated work (694) | `docs/STANDING.md`; `scratch-traps/dicon_serve.md` | all 12 carried; clean-tree item moved to dicon_serve traps |
| What the owner must eventually supply (751) | `docs/STANDING.md` | #43 identity no longer needed (created 2026-09-17); production migration authorization added from the #107 hold |
| The maintenance contract — this is the part that keeps working (768) | workspace AGENTS.md / HANDOFF contract (written separately) | |
| Historical session notes — 2026-09-07 (800) | archive only | dated orientation; branch and doctor commands are superseded by the workspace |
| This session's intent (826) | archive only; `docs/LESSONS.md` | session intent; "budget half the session for verification" and load lessons kept |
| First: re-triage, then trust nothing you are told is done (845) | archive only; `docs/LESSONS.md` | #99 finding landed; the verify-claims lesson merged into LESSONS |
| Where the queue actually stands (874) | archive only | landed-work narrative, 2026-09-07 |
| Re-triage found the prompt itself wrong twice — check it, do not trust it (903) | `docs/LESSONS.md` | merged into "a recorded claim is a hypothesis"; `git log` before a spec is already in DELEGATION.md |
| The blob credential exists — start from here, do not recreate it (920) | `docs/STANDING.md`; `scratch-traps/speechrelay-control.md` | identity fact to corrections; SAS-string trap to control; "no writer" superseded |
| The next session's plan (944) | archive only | dated plan; all six items landed or superseded (#104, #105, #109, #78) |
| What the owner is handling — do not wait on it (996) | `docs/STANDING.md` | needs-owner list and "#46/#47 owner writes" superseded by DECISIONS 2026-09-07 (assistant drafts, owner edits) |
| Decisions already made — do not re-litigate (1010) | `docs/STANDING.md`; `scratch-traps/missing-decisions.md` | 24 carried with DECISIONS headings; 3 missing from DECISIONS; design vendoring restated as `vendor-pin.mjs`; retention superseded 2026-08-30 entry noted |
| Waiting on the owner — do not do these (1120) | `docs/STANDING.md` | DMARC done; token names not carried, only that `.env` holds them |
| Email, verified 2026-09-07 — do not re-litigate (1136) | `docs/STANDING.md` | both traps kept as environment notes |
| Standing rules (1147) | `docs/STANDING.md` | Azure cap superseded by DECISIONS 2026-09-06 "no per-session cap"; "do not rewrite legal pages" merged with the draft-then-edit decision |
| Baselines to hold, measured 2026-09-07 at the SHAs named (1182) | archive only | stale baselines; HANDOFF.md carries current ones |
| Traps this repo has already sprung — do not fall in again (1215) | `docs/LESSONS.md`, `scratch-traps/dicon_serve.md`, `scratch-traps/speechrelay-control.md`, `scratch-traps/speechrelay-play.md` | 44 items: 9 to dicon_serve, 2 to control, 2 to play, 22 merged into LESSONS; 7 already in DELEGATION.md (not repeated); absolute-URL test fixed by #100; sandbox `create-for-rbac` blocker refuted 2026-09-17; `node_modules`/shared dependency now DELEGATION rules |
| Lane lessons, measured (1443) | `docs/LESSONS.md` | 10 lessons kept; scorecards stay here as the record; duplicates of DELEGATION.md rules not repeated |
| Environment notes (1577) | `docs/STANDING.md` | both still true (glibc 2.28, chromium-1228 cached) |
| Ending the session (1587) | workspace AGENTS.md / HANDOFF contract (written separately) | |
