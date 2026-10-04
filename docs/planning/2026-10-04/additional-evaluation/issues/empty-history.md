## Rendered observation

The actual HistoryPanel with successful complete empty sync says No sessions stored yet, offers Check again and points to Settings for erasure. It lacks an in-context creation invitation. The global Playground link exists, so navigation is possible; this is a first-use hierarchy improvement, not an inaccessible destination. Root inspected all widths. The fixture's duplicate page heading comes from the wrapper and is not a product finding. See browser-results.json and screenshots/history-empty.jpg.

Source: control src/app/dashboard/history-panel.tsx complete empty branch; existing storage-unavailable branch already has the approved playground destination.

## Intended outcome and scope

Next to the confirmed-empty message, explain briefly how a playground session recorded with history on can appear here and link to Open the playground. Keep Check again as secondary for someone who just finished, with truthful processing/upload delay. Do not imply an already saved copy or storage when retention is Off. Keep settings available without erasure dominating first use.

Owned: HistoryPanel, minimal dashboard CSS if needed and focused state/render tests. Use the existing destination and retention/access truth; no API/schema or new history feature. Coordinate panel edits with #291/#292/#299.

## Acceptance

Only confirmed successful empty sync presents the first-recording invitation. Loading, partial/failed sync, authentication failure, disabled storage and recent upload uncertainty retain their specific facts/recovery. Phrase any recording instruction conditionally when storage settings are unknown; no extra account read solely for decorative copy. Inspect three widths and keyboard order/activation/focus; meaningful state tests and normal control checks.

## Duplicate check

#303 concerns playground-to-history discovery, while this is history-to-first-capture onboarding. #108/#191 establish truthful empty/error/storage states; #291/#292 concern recovery/races. This supplements rather than re-files their acceptance.

## Design, verification and boundaries

Owner-free follow-up; use the existing queue priority meanings. This task adds no release gate and does not reopen #93 or commercial/storage activation. Read owning AGENTS, current issue comments, relevant DECISIONS and path history before editing. Preserve Transcript identity, existing privacy/retention/consent wording, truthful access/availability and credential/tenant boundaries. No model, cloud resource, billable action, new dependency or legal publication is required by this scope.

For interface/copy work apply `.agents/skills/speechrelay-ui/SKILL.md`: flow-planning, copy-clarity, responsive-adaptation, failure-states where applicable, and screenshot-critique. Personally inspect affected states at 375/768/1440px, keyboard order/activation and visible focus. Shared design changes originate in www and are re-pinned; do not edit vendored files. Run focused meaningful tests and owning format/lint/type/test/build/hygiene/doctor checks; use the control build placeholder. Playground changes also run the existing fixture e2e. Separate fixture evidence from any required live-account proof, and record deployed versus local state.

Evidence: [additional evaluation](https://github.com/adnan-azmat/speechrelay-workspace/tree/main/docs/planning/2026-10-04/additional-evaluation). Audited site HEADs: www bf8541a, docs e581f2a, play bab5dad, control 9651bf7. Root independently checked source, relevant closed/open issue bodies and applicable rendered/probe evidence. No implementation has been performed by filing this follow-up.
