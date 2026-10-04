## Observed problem

The first runnable WAV example keeps its setInterval inside the acceptance handler, clears it only after the whole file has uploaded, and merely prints server errors/close codes. Root executes the exact displayed script with a synthetic WAV: accept then close1006 leaves one active interval, zero clears, no failure exitCode, and the next tick attempts another 32000-byte binary send. See examples.cjs and example-results.json. This proves the fake-transport cleanup gap; an actual Node subprocess exit has not yet been measured.

Source: docs src/lib/examples/quickstart-wav.ts acceptance interval, error branch and onclose; tests/quickstart-wav.test.ts currently covers happy path/input format.

## Intended outcome and scope

Give this small script one terminal cleanup path owning its upload interval and socket. On server error, abnormal close, cancellation or closure without normal confirmed completion, stop upload and report an unsuccessful CLI outcome. Preserve already printed finals. Normal session.completed/end_of_stream remains success. No retry, full SDK or transport redesign. Use bounded acceptance/finalization waits if needed to prevent indefinite execution, without publishing latency promises.

Owned: docs examples/quickstart-wav.ts, exact displayed-source tests and only directly relevant quickstart failure instructions. Keep it a concise first integration.

## Acceptance

Prove normal completion, error before/after acceptance, abnormal close during upload, cancellation, close1000 without confirmed completion and stalled acceptance/finalization. Assert interval cleanup, no terminal sends, one truthful outcome and correct exit status; use a real Node subprocess where necessary for CLI exit evidence. Preserve sample bytes/normal final output. Run docs checks and rendered copy/code checks.

## Duplicate check

#230 introduced this script and its happy-path test; #208's distinct browser helper already has terminal cleanup. #284 is playground worklet cleanup; #297 is playground result/export truth. This owns CLI lifecycle resources and failure status.

## Design, verification and boundaries

Owner-free follow-up; use the existing queue priority meanings. This task adds no release gate and does not reopen #93 or commercial/storage activation. Read owning AGENTS, current issue comments, relevant DECISIONS and path history before editing. Preserve Transcript identity, existing privacy/retention/consent wording, truthful access/availability and credential/tenant boundaries. No model, cloud resource, billable action, new dependency or legal publication is required by this scope.

For interface/copy work apply `.agents/skills/speechrelay-ui/SKILL.md`: flow-planning, copy-clarity, responsive-adaptation, failure-states where applicable, and screenshot-critique. Personally inspect affected states at 375/768/1440px, keyboard order/activation and visible focus. Shared design changes originate in www and are re-pinned; do not edit vendored files. Run focused meaningful tests and owning format/lint/type/test/build/hygiene/doctor checks; use the control build placeholder. Playground changes also run the existing fixture e2e. Separate fixture evidence from any required live-account proof, and record deployed versus local state.

Evidence: [additional evaluation](https://github.com/adnan-azmat/speechrelay-workspace/tree/main/docs/planning/2026-10-04/additional-evaluation). Audited site HEADs: www bf8541a, docs e581f2a, play bab5dad, control 9651bf7. Root independently checked source, relevant closed/open issue bodies and applicable rendered/probe evidence. No implementation has been performed by filing this follow-up.
