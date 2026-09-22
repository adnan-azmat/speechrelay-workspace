# Screenshot critique

Adapted from Impeccable `critique.md`; see ../ATTRIBUTION.md.

Resolve a concrete page, revision and state. Inspect actual screenshots at
375, 768 and 1440px for every visual change. Follow the principles' mode checks;
shared design changes must be checked in paper and ink. Use existing authorized
browser tooling. Do not install Impeccable detectors or start external services.
A lane hands socket/browser work to the orchestrator under DELEGATION.md.

First judge whether the composition belongs to Transcript: output versus chrome,
reading order, primary action, spacing, semantic colour, control boundaries and
speaker labels. Then inspect overflow, long content, relevant empty/error states
and whether the next action is clear. Identify specific visible defects and
fix those within scope, rather than adding decorative polish.

Tab through the changed flow in visual order. Record visible focus, reachable
and operable controls, and focus handling after state changes. Exercise relevant
keyboard activation, not just focus appearance. Check reduced motion and zoom
as applicable. Screenshots do not prove keyboard behavior or screen-reader
announcements; report those checks separately.

Record target/revision, viewport and mode, inspected state, screenshot paths,
keyboard actions and observed results, defects corrected, and remaining gaps.
Separate source review, fixture evidence, rendered evidence and live integration
proof. If rendering cannot run, say so and leave visual acceptance unverified.
A self-review is not independent review; use repository review requirements.

Describe findings by user impact and evidence. Do not import upstream numerical
scores or map its P0–P3 severity table onto the SpeechRelay queue. The issue's
criteria and existing release/owner gates determine completion. Routine visual
acceptance needs no new owner look once its required evidence is verified.
