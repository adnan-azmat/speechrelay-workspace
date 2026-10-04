## Observed problem

The displayed browser helper accepts caller Int16Arrays but serializes any size into one message and drains a supplied array without pacing. Executing the actual published source with a synthetic ten-second chunk sends one 320000-byte message, above the documented 64000-byte/two-second default. Ten one-second chunks send 320000 bytes before any timer. The documented server queue default is eight seconds. These are fake-transport byte/scheduling measurements, not live rejection or observed worker queue occupancy. See examples.cjs and example-results.json.

Source: docs src/lib/examples/quickstart-client.ts sendAudio and transcribePcm upload loop; src/lib/content/quickstart.ts caller instructions; limits.ts input bounds. The prose never requires a caller-paced producer or constrains chunk size.

## Intended outcome and scope

The higher-level copyable example accepts buffered PCM without immediately violating documented input bounds: split at whole-sample boundaries and pace by audio duration. A low-level sendAudio may remain explicitly caller-paced, with its documented/validated size contract, while transcribePcm owns bounded pacing. Preserve every sample, ready/finish/dispose, final/gap handling and safe credential/error behavior. No SDK, recorder, resampler or new transport protocol.

Owned: docs examples/quickstart-client.ts, adjacent quickstart caller prose and executable-example tests. Keep a single source for displayed and tested code.

## Acceptance

Execute the displayed snippet with oversized chunks, buffered input beyond eight seconds, a normally paced producer, empty input and disposal while waiting. Assert maximum message bytes, whole-sample byte equivalence, virtual-time send schedule, one stream.end after input, no sends after disposal, and truthful error/result handling. Preserve existing partial/final tests. Run docs checks and inspect code/copy at required widths.

## Duplicate check

Closed #208 made the helper executable and corrected final/gap semantics; it did not cover chunk/rate bounds. #180/#230 concern presentation; #26 is SDKs; #289 is core serving instructions. This is a newly reproduced public-example input boundary, not any of those scopes.

## Design, verification and boundaries

Owner-free follow-up; use the existing queue priority meanings. This task adds no release gate and does not reopen #93 or commercial/storage activation. Read owning AGENTS, current issue comments, relevant DECISIONS and path history before editing. Preserve Transcript identity, existing privacy/retention/consent wording, truthful access/availability and credential/tenant boundaries. No model, cloud resource, billable action, new dependency or legal publication is required by this scope.

For interface/copy work apply `.agents/skills/speechrelay-ui/SKILL.md`: flow-planning, copy-clarity, responsive-adaptation, failure-states where applicable, and screenshot-critique. Personally inspect affected states at 375/768/1440px, keyboard order/activation and visible focus. Shared design changes originate in www and are re-pinned; do not edit vendored files. Run focused meaningful tests and owning format/lint/type/test/build/hygiene/doctor checks; use the control build placeholder. Playground changes also run the existing fixture e2e. Separate fixture evidence from any required live-account proof, and record deployed versus local state.

Evidence: [additional evaluation](https://github.com/adnan-azmat/speechrelay-workspace/tree/main/docs/planning/2026-10-04/additional-evaluation). Audited site HEADs: www bf8541a, docs e581f2a, play bab5dad, control 9651bf7. Root independently checked source, relevant closed/open issue bodies and applicable rendered/probe evidence. No implementation has been performed by filing this follow-up.
