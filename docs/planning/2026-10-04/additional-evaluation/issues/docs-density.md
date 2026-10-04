## Rendered observation

At 375px in the unchanged local production Quickstart, header bottom is y73, topics disclosure y137, title y237, first task heading y562 and first command pre y902. The collapsed navigation works, but stacked page/section whitespace delays the first useful command beyond the 900px viewport. At 768/1440 the same pre is y774/y795. Root inspected native screenshots and measured positions; see browser-results.json and screenshots/docs-quickstart.jpg. This is a visual density recommendation, not an accessibility failure or speed/conversion claim.

Source: docs docs-nav.module.css mobile margin-bottom space-6; article.module.css h2 margin-top space-7 plus padding space-4; shared main section gap. Keep supplier tokens unchanged where marketing's spacing is appropriate.

## Intended outcome and scope

Use docs-local responsive spacing to connect topics/title/introduction/first task more closely on narrow screens. Preserve paragraph leading, control height, gutter, section rules and the difference between section and paragraph gaps. Keep the desktop sidebar and article reading measure, rather than redesigning navigation or shrinking type.

Owned: docs src/app/docs-layout.css, components/docs-nav.module.css and article.module.css; relevant layout checks. No vendored base.css edits, new tokens, topic search or removal of required access/audio-format instructions.

## Acceptance

Compare before/after overview, Quickstart, streaming and errors at 375/768/1440 and zoom. Measure that representative mobile openings expose more task content without removed facts or crowding. Preserve sidebar/breakpoint behavior, topics disclosure, current-page labels, heading anchors, skip link, copy feedback and visible keyboard focus. Root verified current disclosure keyboard open/close at narrow widths; implementation must retest these and topic selection/breakpoint transitions. Run docs checks.

## Duplicate check

#229 delivered the sidebar/mobile disclosure and remains intact; #122 established section hierarchy; #230 rewrote caller prose. This addresses residual rendered spacing, not those completed structures or a new documentation rewrite.

## Design, verification and boundaries

Owner-free follow-up; use the existing queue priority meanings. This task adds no release gate and does not reopen #93 or commercial/storage activation. Read owning AGENTS, current issue comments, relevant DECISIONS and path history before editing. Preserve Transcript identity, existing privacy/retention/consent wording, truthful access/availability and credential/tenant boundaries. No model, cloud resource, billable action, new dependency or legal publication is required by this scope.

For interface/copy work apply `.agents/skills/speechrelay-ui/SKILL.md`: flow-planning, copy-clarity, responsive-adaptation, failure-states where applicable, and screenshot-critique. Personally inspect affected states at 375/768/1440px, keyboard order/activation and visible focus. Shared design changes originate in www and are re-pinned; do not edit vendored files. Run focused meaningful tests and owning format/lint/type/test/build/hygiene/doctor checks; use the control build placeholder. Playground changes also run the existing fixture e2e. Separate fixture evidence from any required live-account proof, and record deployed versus local state.

Evidence: [additional evaluation](https://github.com/adnan-azmat/speechrelay-workspace/tree/main/docs/planning/2026-10-04/additional-evaluation). Audited site HEADs: www bf8541a, docs e581f2a, play bab5dad, control 9651bf7. Root independently checked source, relevant closed/open issue bodies and applicable rendered/probe evidence. No implementation has been performed by filing this follow-up.
