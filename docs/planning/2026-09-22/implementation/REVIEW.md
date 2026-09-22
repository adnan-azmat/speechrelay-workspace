# Local implementation review — 2026-09-22

These are dated evidence records, not a replacement issue queue. All changes
remain uncommitted and undeployed. HEADs: workspace 46b49f9, play f02dbfd,
control 3b1ba2e. Agent reports distinguish their restricted sandbox checks
from the main checkout verification below.

## Batch 1

The main agent read final files and performed separate adversarial and security
passes using the owning reviewer definitions. No independent extra reviewer
agent is claimed. No handler/schema/ownership, credential persistence, new
network origin, vendor pin, storage/access activation or deployment changed.

- #202: all skill references and authority/attribution reviewed, validator valid,
  workspace tests 32 passed. Review caught the ignored skill; a narrow
  .gitignore exception now exposes only speechrelay-ui and keeps other fetched
  tools ignored. Manual scenario walkthroughs are not empirical compliance proof.
- #203: main full suite 256 passed; build, formatting, typecheck, hygiene and
  bundle checks passed (184.6 kB gzip under existing 200 kB budget). Lint exits
  zero with one cleanup-hook dependency warning; cleanup reads stable refs and
  setters. Initial browser run 45 passed/4 failed on a stale account-copy
  assertion; corrected to the existing shared Account region, then 49 passed.
  Examined deadline ordering, late permission track disposal, worklet URL
  cleanup, acceptance watchdog, token memory-only handling and generation
  invalidation. No grant refund or live-worker claim. The supplemental e2e
  typecheck reports a pre-existing fixture definite-assignment issue, recorded
  by the lane; standard repository typecheck passes.
- #206: main full suite 394 passed; build and standard checks passed. Review
  then corrected touching action controls using existing dashboard actions CSS,
  and preserved focus on manual status checks with guarded aria-disabled
  controls. After these small UI corrections, 31 focused tests and all fixture
  browser scenarios pass; the next integrated control check includes these
  corrections. Readback has its own bounded budget, never auto-resubmits,
  validates response shapes and never renders arbitrary server messages.
  Account reload uses the normal route, no deletion-success claim or OAuth.

## Rendered evidence

Main personally inspected screenshots in screenshots/ at 375, 768 and 1440px:
play checking, permission waiting, connecting, startup timeout, recovered
capture and signed-out states; control lost response/readback success,
readback failure, pending erasure, expired authentication and member blocker.
No horizontal page overflow was measured. Play artifacts use the production
build plus existing fake API/socket/audio fixtures. Control artifacts bundle
actual panels and design styles into an explicitly labeled component fixture;
Next navigation/link routing is stubbed. They do not prove server routing,
OAuth, actual deletion, storage or live worker integration.

Keyboard: play cancellation restores Start, timeout focuses the error heading,
recovery requires a fresh Start; all 49 Chromium journeys pass. Control Enter
opens confirmation, Escape returns to its initiator, and a failed manual GET
leaves focus on Check current state, tested at all three widths. Actual assistive
technology announcement count and hardware/mobile input are not verified.
Reduced-motion browser preference was used; native screen-reader behavior is
not inferred from aria markup. Existing static explanation blocks still separate
play controls/progress at this baseline; #204 addresses that observed layout.

Scripts in verification/ document the local fixtures and contain host-specific
paths; they are evidence helpers, not new product tooling or a live integration
suite. Screenshots may show the fixture-only explanatory label. Raw checker
JSON preserves the first e2e failure; the 49-pass rerun supersedes it, not erases it.

Mutation checks: in completed isolated lane worktrees, removing late-stream
track stopping and classifying network failure as definite rejection each
compiled and made its focused regression fail. Both original files were
restored. Final #206 formatting, lint and typecheck passed after UI review.
The failed manual-readback focus browser assertion was reproduced, then the
existing aria-disabled styling plus guarded handlers preserved focus; all
three-width fixture checks passed after correction.


## Owner feedback during implementation

The owner asked for a useful conversation illustration (repeat turns, simultaneous overlap, potentially three people with distinct colours, and no “Recorded example” label), a stronger pricing page, and attention to similar product-quality details across pages. Actual direction is recorded in core DECISIONS. #210 was refined before assignment to cover pricing hierarchy/layout and copy, preserving approved commercial terms. The shared illustration needs a producer-first follow-up because both www and play use the vendored component; no consumer-only edit is permitted. Review should evaluate content usefulness and hierarchy, not only technical pass/fail.

## Batch two review in progress

#204, #207 and #208 agents finished and their isolated deltas were integrated locally. Main additionally corrected #204's speaker-admission-without-words edge case, keeping the no-speech retry instead of empty export controls. The e2e no-speech fixture now includes speaker admission. The old accessibility test expected destructive reset before exports; it was updated to verify copy/download/reset keyboard order and return focus to Start, matching #204. Initial full e2e had 48 passes and that one obsolete assertion; rerun is pending in the log.

#208 full docs format/lint/typecheck/test/build/text-hygiene/bundle checks passed locally. Main browser copied exact displayed helper bytes through a stubbed clipboard, checked no external requests and keyboard-scrollable code at 375/768/1440. Six top/code screenshots were personally inspected. Code remains a long horizontally scrollable sample; the old clipped mobile topic navigation is handled by #209. These checks are local documentation evidence, not API/credential proof.

#207 browser component fixtures passed 30 storage on/off scenarios across 375/768/1440: empty project, loading, load failure, pending save and success. All 15 storage-off screenshots personally inspected so far; storage-on visual review and final full checks remain. Existing mutation recovery/keyboard browser harness was rerun on the integrated flags. Harness initially returned the wrong success response shape, correctly producing uncertain readback; corrected to the actual retention endpoint response before the successful 30-scenario run. No live storage/deletion occurred.


## Editorial refinements requested during main review

The owner explicitly asked for stronger page text, omission of unnecessary content, end-to-end experience, consistency and existing brand colour use, calling out docs/playground. Recorded in core DECISIONS. Main is refining the completed #204/#208 lanes within those outcomes:

- Play: neutral value copy replaces repeated sign-in instruction. The server shell remains; after recording starts or a transcript exists, the heading compacts and introductory/preflight prose leaves the working view. Before permission it remains visible; clearing returns preparation. A data attribute plus scoped CSS preserves lazy imports and one h1. Add a browser assertion that preflight is visible before capture and hidden after acceptance. Static explanation wrapper also receives separation from result/recovery actions, fixing adjacent surfaces seen in screenshots.
- Docs: the short caller and error/result contract precede a native, keyboard-operable disclosure containing the exact complete stream helper. This preserves byte-exact copy, no-JS availability and the tested helper implementation while reducing initial reading burden. No new dependency or shared vendor changes.

Fresh complete play/docs checks and screenshots are required after these refinements; prior screenshots remain historical until replaced. #210 lane completed its owner-refined pricing layout and is integrated; main checks/browser critique pending. All twelve requested Astra low lanes have been launched; the original three batches are finished. #211/#213 final batch reviews/design work continue. New #214 is the separate shared illustration follow-up, not one of the original twelve.

#207 full main suite: 404 tests / 48 files passed; full checks passed, with no dynamic-dashboard bundle coverage. All 30 storage on/off screenshots personally inspected. #205 integrated main suite and Chromium e2e passed (53 browser cases) before the editorial refinement. #209 first full suite: 186 passed / one metadata-length failure. Main shortened the overview description; the metadata/availability subset then passed 12 tests, final build/format/bundle passed. Keyboard and no-JS navigation on overview/quickstart/endpoints passed at all widths. No Firefox/WebKit browser binaries are installed here; coverage is Chromium only.

#212 main independently read the complete proposed schema/state/rollout design and both follow-ups against source ownership and consumer paths. Corrected an ambiguous draft phrase to explicitly remove blobs before removing grants. Main reran the actual-code offline reproduction: six tests passed, including the additive DDL smoke check. Archived a durable version that runs from control with `pnpm exec vitest run --config ../docs/planning/2026-09-22/implementation/verification/vitest-212.config.mts`; it also passed six tests. Only control source references the session API in the five web repositories; no external consumer was assumed verified. Proposed budgets are choices, not throughput guarantees. Live Azure and #107 remain unverified/held. Follow-up publication/review labels pending.

## Final integrated review — 2026-09-22

All twelve requested Astra/low agents returned, in four batches of three. One
built-in agent and eleven local Codex CLI lanes were used because retained
threads exhausted the built-in tool's lifetime thread limit; CLI headers confirmed
the requested model/effort. No more than three implementation lanes ran together.
All owned deltas were integrated with baseline hash guards. No agent committed.
No main commit, push, deployment, migration or access/storage activation occurred.

Nine implementation tasks (#202–#210) are locally implemented and accepted by
main engineering/UI review. #212's discovery/design deliverable is accepted with
ready/blocked follow-ups. #211 produced a useful partial acceptance packet;
#213 produced verified defects and a proposed design but still has explicit
engineering evidence gaps. **Twelve returned reports is not twelve fully closed
issues.** All original tasks remain in review locally; no final implementation
SHA exists. The central queue is the status authority.

### Actual final checks

- Play: format/lint/typecheck/test/e2e/hygiene/bundle pass. **264 tests / 23 files,
  53 Chromium e2e tests**. E2e includes its production webpack build with fixture
  origins. Final first-load **595.2 kB raw / 184.7 kB gzip**, budget 200 kB.
  Existing cleanup-hook dependency lint warning remains; it is not a new failure.
  `play-state-copy-final-checks.json`, then `play-final-checks.json` after the
  final incomplete-transcript wording correction, supersede earlier runs.
- Docs: **187 tests / 25 files** and format/lint/typecheck/build/hygiene/bundle
  pass. Route gzip 173.2–174.3 kB against 180 kB. `docs-editorial-checks.json`
  initially had one old test selecting the first JS block; it now selects the
  exact helper block and still verifies executable bytes. Final format/test
  pass in `docs-editorial-final-checks.json`; product build is unchanged by that
  test-selector correction. Previous metadata failure was corrected in #209.
- Www: **227 tests / 25 files**, all commands pass. Pricing 172.6 kB gzip against
  180 kB. `www-210-checks.json`.
- Control: **404 tests / 48 files**, full commands pass from #207 combined with
  #206. Build used `DATABASE_URL=postgresql://replace-me`. No prerendered dashboard
  routes means its bundle command does not prove dashboard performance.
- #212 actual-code reproduction: six tests pass, including proposed additive SQL
  smoke check. #213: ten actual-handler fault tests independently rerun by main,
  all pass (24.28 s). These pass by demonstrating current defects; they are not
  repaired-backend tests, live storage proof or independent PostgreSQL scheduling.

### Final visual and behavioural acceptance

Main inspected pricing at 375/768/1440: free evaluation is first, the one filled
existing-green CTA is clear, API terms remain explicitly planned, and the upgrade
is subordinate. Keyboard focus, local waitlist activation and canonical playground
href pass; no form submission. No legal/commercial copy was changed.

Play hierarchy captures cover idle, signed-out, active, finishing, complete,
no-speech and disconnected states. Main inspected all initial active/terminal
views, then the editorial changes and signed-out/idle at all widths. The final
state-specific pass hides the live-word legend after termination, hides repeated
signed-out visual status while retaining its live region, and changes the
incomplete result text to “The text shown may not include everything that was
said” so it does not incorrectly point below itself. Active legend remains.
All fifteen availability captures (down, unknown handshake, daily refusal, failed
visit report, disconnected with text) were inspected at all widths. Copy/export,
clear order/focus, no-speech retry and preflight-before-capture are browser tested.
The 429 fixture assertion was corrected to the actual daily-session mapping;
this was a harness error, not a changed capacity contract.

Docs browser checks cover exact helper-byte copying, helper disclosure keyboard,
clipboard unavailable/manual selection, internal code scrolling, no unexpected
requests, JS/no-JS native disclosure and all eleven topic links in keyboard order
at all widths. Current Streaming marker href is exact. #209's eighteen original
route/width/JS combinations passed, plus six complete traversal/disclosure cases.
Main inspected overview, caller/disclosure and no-JS open-helper views at all
widths; #211 independently inspected all twelve navigation captures. Chromium
only; Firefox/WebKit and native assistive technology unverified. Long protocol
code intentionally scrolls inside the code box. The short caller precedes the
full helper so readers need not scroll through it to understand usage.

The initial editorial play test caught a genuine lost sign-in preflight statement;
main restored it before the capture action rather than weakening the content
policy test. Source/check pass alone was not treated as visual acceptance.

### Discovery/security disposition and follow-ups

Main's separate reviewer/security pass on #213 confirms no new runtime/store
mutation in this task. The ten-test harness uses actual handlers, fake identities,
PGlite and FileKeyStore. A real deletion finalizer with a fixture content-completion
marker can finish before the delayed playground put, after which SQL ownership
is gone and the external record is unrevoked. This demonstrates inconsistency;
it does not demonstrate possession of an orphan secret or live exploitation.
An expiring SQL lease or pre-put marker check alone cannot fence an external
late write. Conditional create/tombstones are a proposal requiring compatibility
proof, not an implemented interface. True driver COMMIT/lost acknowledgement,
independent-connection ordering, lost HTTP delivery and terminal metadata retention
remain unresolved. Do not mark the design implementation-ready from these tests.

- [#214](https://github.com/adnan-azmat/speechrelay/issues/214): authored repeat
  turns/overlap and clearer caption, producer-first; no live capability inflation.
- [#215](https://github.com/adnan-azmat/speechrelay/issues/215): ready bounded
  history continuation specification after main review; full normative design in
  issue body. [#216](https://github.com/adnan-azmat/speechrelay/issues/216) retention
  depends on its shared adapter/schema. Neither lifts #107 or changes #93.
- [#217](https://github.com/adnan-azmat/speechrelay/issues/217): P1 current
  playground deletion/publication risk, blocked on #213 interface/fault review.
  [#218](https://github.com/adnan-azmat/speechrelay/issues/218): blocked bounded
  revoke-only repair/inventory. Do not infer unknown credential ownership.
- [#219](https://github.com/adnan-azmat/speechrelay/issues/219): print selector
  hides legal article titles/dates. Main confirmed the public image and broad
  `header` selector against LegalDocument. Producer fix then one coordinated
  consumer repin with #214; legal wording unchanged. Not implemented here.

The #211 packet preserves per-issue pass/partial/unknown verdicts and live gates.
Main closed #151 only after explicitly revising its stale raw-size criterion,
keeping the original unmet target and real before/after measurements in its body
and comment. No repeated server/client split. Other sampled old issues received
precise residual-evidence comments and remain open; #180 awaits #208 publication,
#193 additionally needs #219, #173 still requires its explicit live-account pass.

No owner answer is needed for the next engineering work. The owner's actual copy,
experience, illustration and delegated-acceptance directions are in DECISIONS;
recommendations are not new brand/legal/access approvals. Public captures lack
response-to-deployment-SHA correlation and are marked accordingly. Local tests
cannot discharge OAuth, worker, physical-phone, Azure or storage gates.

### Final workspace reconciliation

Workspace tests: **32 passed in 1.49 s**. Core governance: **17 passed in 3.94 s**;
explicit dirty API.md/DECISIONS.md hygiene checked separately from the historical
HEAD comparison. Control final design-document format/hygiene also pass.
All seven HEADs rechecked unchanged; owned-file content hashes are in
verification/final-local-inventory.json, so dirty-tree evidence has an exact
local content reference without inventing a commit SHA. Git diffs have no
whitespace errors. Latest queue labels re-read and stored in queue-final.json.

`workspace_doctor.py --probe-github` returns **OVERALL fail**, honestly: www,
control, play and docs doctors reject their dirty trees. Direct read-only doctors
confirm this is the failing condition; manifests/tools/default branches and prior
HEAD receipts pass. Core/status doctors pass, handoff passes, next four issues
are open, and CI is success on all six current default-branch HEADs. CI does not
cover the uncommitted delta. No receipt was fabricated or written. These dirty
paths are intentional review deliverables, not work to reset to make a doctor green.

Final browser captures were refreshed after the last state-copy correction;
play-204 and play-205 harnesses both pass. Final completed views at all three
widths were personally re-inspected. All logs/JSON, full twelve reports and
reproduction sources remain under this durable directory. The generated screenshots
are evidence artifacts; agents must still critique their own subsequent revisions.
