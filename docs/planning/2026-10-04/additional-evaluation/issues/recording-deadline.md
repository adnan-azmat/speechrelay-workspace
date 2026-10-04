## Current limitation

History shows a retention duration; detail says the duration after it ran. Someone revisiting an older recording must calculate its availability deadline to decide when to export it. The authoritative session SELECT already computes effective expires_at (including lowered retention). List data exposes it, while getSessionDetail and dashboard view shapers/types drop it. This is a source-backed enhancement, not a measured missed export or storage expiry regression. Existing history/detail screenshots confirm duration-only presentation; no new live-account expiry check was performed.

Source: control src/lib/sessions.ts sessionFields effective expires_at and getSessionDetail projection; src/lib/dashboard/data.ts shapers and types.ts; history-panel.tsx and sessions/[sessionId]/session-detail.tsx retention display. Closed #242 fixed the backend effective expiry.

## Intended outcome and scope

Carry the existing authoritative effective deadline into history/detail and render a concise local date/time using the existing LocalTime convention. Describe when content becomes unavailable for access; do not promise exact physical erasure then. Keep useful duration context, export links and any retrieval failure feedback. No countdown, notification, retention policy change or client-computed replacement for server expiry.

Owned: existing src/lib/sessions.ts SessionDetail type/projection to forward its selected expires_at, dashboard data/types, HistoryPanel, SessionDetail and focused shaping/render tests. No schema, new expiry computation, sweep, blob versioning or legal copy changes. Coordinate history/detail files with #291/#292/#299.

## Acceptance

Show correct deadlines for near-expiry and long-retained sessions, lowered retention, raising settings without extending old retention, timezones/date rollover and an older response without expiry. Missing expiry remains unknown rather than a guessed date. Unavailable/deleted content and source errors retain honest states. Verify data-shaping preservation and rendered dateTime/local timezone at 375/768/1440 with keyboard/focus. A later account check, if required, uses existing live-check authority separately.

## Duplicate check

#242 returned correct effective backend duration/expiry but did not expose a calendar deadline in UI shapers. #263 owns physical version cleanup; #282 local spool expiry; #299 download recovery; #303 discovery. This displays an existing datum without reimplementing any enforcement.

## Design, verification and boundaries

Owner-free follow-up; use the existing queue priority meanings. This task adds no release gate and does not reopen #93 or commercial/storage activation. Read owning AGENTS, current issue comments, relevant DECISIONS and path history before editing. Preserve Transcript identity, existing privacy/retention/consent wording, truthful access/availability and credential/tenant boundaries. No model, cloud resource, billable action, new dependency or legal publication is required by this scope.

For interface/copy work apply `.agents/skills/speechrelay-ui/SKILL.md`: flow-planning, copy-clarity, responsive-adaptation, failure-states where applicable, and screenshot-critique. Personally inspect affected states at 375/768/1440px, keyboard order/activation and visible focus. Shared design changes originate in www and are re-pinned; do not edit vendored files. Run focused meaningful tests and owning format/lint/type/test/build/hygiene/doctor checks; use the control build placeholder. Playground changes also run the existing fixture e2e. Separate fixture evidence from any required live-account proof, and record deployed versus local state.

Evidence: [additional evaluation](https://github.com/adnan-azmat/speechrelay-workspace/tree/main/docs/planning/2026-10-04/additional-evaluation). Audited site HEADs: www bf8541a, docs e581f2a, play bab5dad, control 9651bf7. Root independently checked source, relevant closed/open issue bodies and applicable rendered/probe evidence. No implementation has been performed by filing this follow-up.
