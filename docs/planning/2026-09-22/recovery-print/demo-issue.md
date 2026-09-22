## Outcome

Make the illustrative conversation a compelling, lightweight demonstration of streaming words and simultaneous named speakers. Owner requested this during the 2026-09-22 session and explicitly requested Astra low implementation with the SpeechRelay UI skill.

## Scope and acceptance

Producer www: `src/design/transcript-replay.tsx`, its CSS module and focused tests. Three named marketing speakers; two in the playground variant. Preserve illustrative labelling and the current two-speaker free playground limit. Use existing Transcript tokens, no new dependency, network call, audio, assets or inference. No brand change.

Word progression and two concurrent speaker turns must be visible. Stable layout, restrained speaker colours/signal marks, pause/resume/replay accessible by keyboard. Full transcript once in accessible reading order for SSR/no JavaScript and reduced motion; no repeated live announcements. No live-service or latency claim.

Apply workspace `.agents/skills/speechrelay-ui/SKILL.md`, flow planning, responsive adaptation and screenshot critique; canonical www design principles. Main inspects 375/768/1440 screenshots in paper/ink, timed overlap, reduced-motion/no-JS and keyboard evidence. Full repository checks and bundle budgets, producer commit first then one final pin in all four consumers. Public deployment/CI correlation after reviewed push. Existing storage, API, legal and cloud gates remain unchanged.
