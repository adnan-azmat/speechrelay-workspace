## User-visible outcome

The playground feels like a working speech tool: preparation before capture, conversation while listening, and preservation/review after finishing. Replace the mixed demonstration/operation/result composition with three deliberate views of the existing session flow. These are presentation states, not a new protocol or three new capture routes.

## Evidence and current baseline

Earlier rendered audits show a large introductory heading and stacked controls/speaker key above live words, then fictional demo/onboarding content restored below real finished output and clearing styled more strongly than saving. See [playground screenshots](https://github.com/adnan-azmat/speechrelay-workspace/tree/main/docs/planning/2026-10-04/playground-audit/screenshots). They document play bab5dad; current play 4bdba4d has subsequently fixed #284/#290/#297/#306. Recheck HEAD and those behaviors before editing; preserve them rather than recreating the old bugs.

## Composition and journey

1. **Prepare:** a concise introduction, clearly labelled example, current sign-in/availability/allowance information, approved pre-start recording/privacy/speaker disclosures and the primary Start action. Existing recording preferences remain available through the current settings path; show known settings truthfully rather than inventing a local toggle or assuming storage is on. Keep English-support entry work #309 visible once delivered.
2. **Live:** compact capture controls with microphone state, elapsed time and Finish; Stop without final transcript stays secondary. Conversation is the main reading surface, with a compact legible speaker key and secondary expandable details. Deliberately adapt wide/narrow layouts using existing tokens. Preserve all eight slots plus Unknown speaker, speaker.update statuses, overlap lanes, gap/provisional meanings, readable text, quota/drain warnings and full exports. Supporting controls must not displace the words or obscure focus.
3. **Result:** truthful normal/interrupted/no-speech outcome, actual conversation, completeness/storage notes, keep/export/view actions and secondary restart. No fictional replay in the normal result path. Stored-recording playback remains in the existing account-owned viewer when data becomes available; do not build an immediate local audio recorder/player to fill this view. An unrecorded result retains the only-copy warning and navigation protection. Help remains reachable.

Changing view must not remount capture, reconnect a session, discard words or issue another token. Restart requires the existing deliberate user action. Preserve the server-rendered landing shell and lazy capture modules, one main landmark, stable output and established terminal/focus behavior.

## Scope and work organization

Owned: play src/app/page.tsx, playground.tsx, page.module.css and static-sections.tsx; non-legal interface messages and rendering/lifecycle/e2e tests as needed. Small presentational components may be extracted while session ownership remains stable. Header/account navigation is owned by the recordings journey task, not this issue. No backend, new retention semantics, wire/model or new library.

This is a **parent delivery issue** for existing #300 (live hierarchy), #301 (finished content) and #302 (result actions). Their acceptance and evidence remain authoritative sub-work; do not implement or file them twice. An implementer can deliver them together under this redesign, recording proof on each child, or reuse them if they land first. Their completion alone does not prove the overall journey. Related functional tasks #295/#296/#298 remain independent and must not regress; no need to rebuild their transcript algorithms for this layout.

## Acceptance

- A cold visitor can identify what to do before Start; an active visitor primarily sees the conversation; a finished visitor can identify how to keep/read the actual result before clearing it. Show a complete preparation → capture → finish → result → restart walkthrough, not just three static component screenshots.
- Verify signed-out/unknown/signed-in entry, limited or exhausted allowance, history on/off/unknown, one/two/eight/unknown speakers, long/overlapping speech, quiet input, finishing, interrupted and no-speech results. Keep relevant exception/status information conspicuous and provisional text honest.
- Navigation and view transitions preserve unsaved text, microphone/socket ownership, scrolling/reading state and focus. At most one primary action in each view; secondary actions stay discoverable and keyboard-operable.
- Verify all three child criteria or link their already verified completion. Fresh overall responsive/browser evidence must show a material composition improvement, not only button reorder or reduced padding.

## Authorities, checks and completion

Owner approved filing these three structural redesigns on 2026-10-04 after requesting larger UI/UX improvements rather than more isolated polish. Preserve the approved Transcript paper/ink identity, fonts, semantic colors, speaker shapes, readable measure, rules/indents and control states. This is ordinary layout/flow work within that identity. No rebrand, new product capability, cloud spend, commercial/storage activation or legal wording change is part of this scope. Existing availability, #93 exposure hold and consent/retention decisions remain authoritative; this is P3 later work, not a new launch gate.

Read owning AGENTS, current DECISIONS, design principles, and `.agents/skills/speechrelay-ui/SKILL.md` with flow-planning.md, copy-clarity.md, responsive-adaptation.md, failure-states.md and screenshot-critique.md. Start with a concrete state/route map and local rendered layout, then implement and critique the whole journey. Do not request a new brand choice or a routine visual approval already delegated to agents.

Personally inspect before/after at 375/768/1440px, relevant zoom and reduced motion; verify keyboard order, visible focus, focus after transitions, native Back, and loading/empty/error states. Run the owning repositories' format, lint, typecheck, full fast tests, build, text-hygiene, bundle check where defined and doctor. Control build uses DATABASE_URL=postgresql://replace-me; play also runs its existing fixture e2e. Security review applies to auth/token/tenant or data-boundary changes. Use live-checks for required signed-in production evidence with the permitted test users; fixture evidence is not OAuth, worker or storage integration proof. No destructive live check is added by this issue.

Shared files change in speechrelay-www first, then consumers are re-pinned once after supplier work; never edit vendored copies. Keep related shared-path work consecutive. Attach an acceptance-by-acceptance review, exact revisions/checks, inspected artifacts, and deployed versus local state. Close only when the larger end-to-end experience is verified, not merely because component markup changed.
