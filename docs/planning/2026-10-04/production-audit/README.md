# Production engineering audit — 2026-10-04

The inspected repositories are **not yet production grade**, even excluding existing owner and dependency holds. Four P1 defects affect active quota policy, processed usage, customer-content retention and microphone teardown. Ten more owner-free tasks address recovery, database resource control, concurrency, input validation and operator reproducibility. All fourteen were filed as open `status:ready` issues in the shared queue, with an owning repository, priority, acceptance criteria, invariants, test instructions and measured evidence distinguished from inference. Nothing was implemented or deployed in this audit.

The owner asked for three Sol medium auditors covering UI/UX, control/security and core/delivery, followed by independent verification and deduplication. The lanes used `gpt-6.1-sol`, medium reasoning. Root read their full reports, reran each direct control/core probe and the UI failure tests, inspected rendered local pages and checked the open queue plus related closed acceptance records. No P0 issue or new active cross-account read was established. This is broad repository coverage, not a guarantee that no other defect exists.

## Ready backlog

| Issue | Priority | Repository | Work |
| --- | --- | --- | --- |
| [#281](https://github.com/adnan-azmat/speechrelay/issues/281) | P1 | speechrelay | Fix processed-audio accounting when queued audio is discarded |
| [#282](https://github.com/adnan-azmat/speechrelay/issues/282) | P1 | speechrelay | Expire completed local recordings before retry shipping |
| [#283](https://github.com/adnan-azmat/speechrelay/issues/283) | P1 | speechrelay-control | Preserve lifetime playground consumption through account deletion and recreation |
| [#284](https://github.com/adnan-azmat/speechrelay/issues/284) | P1 | speechrelay-play | Release microphone capture when Finish times out before worklet flush acknowledgement |
| [#285](https://github.com/adnan-azmat/speechrelay/issues/285) | P2 | speechrelay-control | Reuse one database pool per control server process |
| [#286](https://github.com/adnan-azmat/speechrelay/issues/286) | P2 | speechrelay-control | Serialize rate-limit decisions for the same bucket and address |
| [#287](https://github.com/adnan-azmat/speechrelay/issues/287) | P2 | speechrelay-control | Bound blob retry work in the account deletion request |
| [#288](https://github.com/adnan-azmat/speechrelay/issues/288) | P2 | speechrelay | Keep core content deletion retryable after a partial blob failure |
| [#289](https://github.com/adnan-azmat/speechrelay/issues/289) | P2 | speechrelay | Align the serving quickstart and Compose configuration with HEAT4 |
| [#290](https://github.com/adnan-azmat/speechrelay/issues/290) | P2 | speechrelay-play | Restore the unsaved warning for transcript changes after an early export |
| [#291](https://github.com/adnan-azmat/speechrelay/issues/291) | P2 | speechrelay-control | Bound stalled history and session-delete requests with honest recovery states |
| [#292](https://github.com/adnan-azmat/speechrelay/issues/292) | P2 | speechrelay-control | Keep confirmed deleted sessions out of delayed history responses |
| [#293](https://github.com/adnan-azmat/speechrelay/issues/293) | P3 | speechrelay-www | Bound waitlist submission and preserve input after an unconfirmed response |
| [#294](https://github.com/adnan-azmat/speechrelay/issues/294) | P3 | speechrelay-control | Reject null JSON bodies in public waitlist and playground attempt handlers |

P1/P2/P3 use the existing queue meanings. These findings do not silently amend the settled release bar or reopen a completed issue's broad scope. The microphone timeout differs from #201's missing worker completion: it occurs before worklet flush acknowledgement. The history race differs from #269's server traversal. The rate-limit race differs from #73's move from process memory to database persistence. Local spool expiry and core deletion retry differ from #263's scheduled blob-version observation.

Recommended next session: #281 and #282 together in core, then #283 in control. #284 is the next independent P1; the rest are ready as scoped. Coordinate account-deletion modules sequentially. No new owner answer is needed to implement and verify this engineering work offline.

## Measured baseline

| Check | Result | Boundary |
| --- | --- | --- |
| Core `python -m pytest tests -q` | 867 passed, 16 skipped; 180.45 s | Model-free fast tier, one httpx deprecation warning |
| www `pnpm test` | 249 passed, 26 files | Local tests |
| control `pnpm test` | 563 passed, 60 files | Local/in-memory integration tests |
| play `pnpm test` | 302 passed, 25 files | Local tests |
| docs `pnpm test` | 191 passed, 27 files | Local tests |
| status `pnpm test` | 92 passed, 11 files | Local scaffold tests |
| play `pnpm test:e2e` | 62 passed | Chromium with scripted socket and fixture origins |
| Workspace `python -m pytest tests -q` | 49 passed | Handoff and doctor guards |
| Workspace doctor with GitHub probe | Handoff and all local repo doctors pass; overall fail | Existing core/control/play CI billing rejection |
| Five site production builds | Passed | control used documented placeholder DATABASE_URL; play built in e2e; SWC WASM fallback on this cluster |
| Added playground failure assertions | 2 failed, 17 existing passed | Unsaved snapshot and missing-flush microphone teardown reproduced |
| Added control helper deadline assertion | 1 failed, 29 existing passed | History and DELETE both still pending at 60 s |
| Added HistoryPanel stale-read assertion | 1 failed | Confirmed deleted row reappeared when an earlier GET resolved |
| Core negative probes | Four defects reproduced | Real helpers, synthetic spool/store/engine boundaries; no model inference |
| Control direct probes | Five behaviors reproduced | Actual helpers; concurrency uses a controlled query schedule, not independent PG connections |

Existing suites passing does not prove the missing failure cases safe. New negative assertions live only in audit artifacts/detached worktrees and intentionally fail; product tests and product source are unchanged. [Receipts](receipts/) contain frontend outputs and failing assertions with terminal whitespace normalized. Unified repro patches retain required blank-line context markers. Core probe output is saved; the 867-test receipt was observed directly during this session rather than inferred from an old doctor receipt.

## UI/UX evidence and critique

[Browser script](browser-audit.cjs), [component fixture](render-fixture.cjs), [results](browser-results.json), and [inspected contact sheets](screenshots/) cover ten local page surfaces at 375, 768 and 1440 px: marketing home/pricing/waitlist, docs home/quickstart/errors, playground signed-out/fleet-down, status scaffold, and control settings/history. Shared hierarchy, readable text, restrained layout and visible focus are coherent. No horizontal overflow or console/page errors were measured on those surfaces. Skip links had a visible 3 px solid focus outline; visible header disclosures opened with Enter, closed with Escape and restored trigger focus.

Control was rendered from actual components with synthetic state, not an authenticated Next.js route or live account. Status remains the intentional undeployed placeholder. Marketing/docs use paper by default; playground/control use ink. The two-mode captures were programmatic token checks, not a claim about a shipped theme switch. The first capture showed a few mixed-mode frames after immediate DOM overrides; captures were stabilized with font readiness and two paint frames before the final sheets. The fixture wrapper's titles are not product defects. These checks do not establish screen-reader compatibility or all browser/audio hardware behavior.

The actionable UI problems are recovery and state fidelity: timeout must release capture, later transcript text must restore unsaved protection, history reads cannot undo deletion, and stalled requests must reach honest recoverable outcomes. No brand/legal redesign or new navigation feature is proposed without evidence.

## Reproduction and source records

- [UI lane](UI.md): source scope, exact failure paths, related closed issues and acceptance criteria.
- [Control lane](CONTROL.md): quota deletion, pool construction, concurrent limits, deletion budgets and JSON validation; executable probe blocks. Extract the loader plus each probe and pipe to Node from control as documented.
- [Core lane](CORE.md): accounting, retention, retry discovery and configuration; [durable executable probe](repros/core-negative-probes.py). Run with the core CPU Python environment from any working directory.
- [Playground repro patch](repros/play-lifecycle.patch) and [control deadline repro patch](repros/control-deadlines.patch): apply to a detached checkout at the audited SHA, with its normal dependencies, then run the named existing test file.
- [History race fixture](repros/audit-history-race.test.tsx): copy into control tests on the audited SHA and run Vitest. This reaches the actual parent's successful-delete callback; no live DELETE occurs.
- [Exact issue bodies and inventory](issues/proposals.json): created #281–#294. [Open queue before audit](issues/open-before.json) records excluded existing work.

Audited source revisions are recorded in each lane. Core was `3194b96`, control `9651bf7`, play `bab5dad`, www `bf8541a`, docs `e581f2a`, status `904dfff`; all main product checkouts stayed clean.

## Exclusions and deployment boundary

Existing owner/dependency holds were not relabelled ready or duplicated: #93 operating model/public exposure, GitHub Actions billing, #9/#91 hosting/subscription cost, #71/payment decisions, #248 hosted observability spending, #280 matched quality/all-eight identity evidence, #264 second-worker-VM quota proof, and #263 observation due October 7. API issuance and paid activation remain closed under existing decisions. No cloud resource, paid action, legal publication or production write was made.

The workspace doctor found the handoff still naming closed #279/#278/#196 and old fleet image `cux`; this session replaces those stale next tasks and cites the already-recorded `cuy` rollout in AZURE_VALIDATION §45. Fleet state was not queried live. Fresh GitHub checks show core/control/play Actions blocked before jobs by billing, while www/docs/status latest default-branch CI is green. Local tests/builds are separate evidence and do not turn that CI red into green.

No live OAuth, production allowance replay, content deletion, fleet soak, Azure lifecycle or outage injection ran. Rate-limit completion must add genuine two-client Postgres evidence; no production concurrency measurement is claimed. Actual container/model smoke must use Slurm or an existing authorized host. Each later implementation follows its owning checks, security review and authorized deployment/live-check workflow.

Skill-observer: no new lesson beyond the already-recorded rules about stale handoff reality and independent verification of delegated reports; no skill change proposed.
