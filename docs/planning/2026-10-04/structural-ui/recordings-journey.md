## User-visible outcome

A returning signed-in user understands where to capture, find past work and manage the account. Make Playground, Recordings and Account recognizable primary destinations across play and control, using the existing routes. The recording list and transcript/audio detail form one deliberate review workspace, rather than a result link followed by account/API navigation detours.

## Evidence and current baseline

Play's HeaderAccount/footer point at /dashboard; the direct sessions link appears in recorded results. Control overview leads with organization/project/key controls. Sessions list and detail already support actual transcript/audio, downloads and deletion. See [recordings screenshots](https://github.com/adnan-azmat/speechrelay-workspace/tree/main/docs/planning/2026-10-04/playground-audit/screenshots) and current play header-account.tsx/control dashboard-nav.tsx/history-panel.tsx/session-detail.tsx. Earlier artifacts use control 9651bf7; current b788df5 includes #291/#292 recovery fixes. Recheck latest source; retain those fixes and earlier #267/#271 playback/transcript behavior.

## Journey and layout

- Signed-in navigation makes the existing /dashboard/sessions destination directly discoverable before and after capture. Use consistent user-facing destination names, distinguish app navigation from global product/docs links and account identity, and keep mobile disclosure usable. Do not recreate a second account bar. A label such as Recordings includes saved transcript-only sessions and must not promise audio for every row.
- The recording list leads with readable identifying session facts and a clear open/read action; download/delete remain available with deliberate secondary hierarchy. Empty, syncing, partially available and failed states explain the next useful action instead of looking like the same blank library.
- The detail leads with readable conversation and available playback, with meaningful session context, export actions and availability information together. Keep timestamp playback, speaker lanes/names/unknown, full text, direct-to-storage audio and deletion recovery. Place secondary technical data and dangerous actions where they support the reading task.
- Back to recordings, opening another saved session, and returning to the playground have predictable context/focus. Preserve list position or clearly restore the selected row where practical without storing credentials or recording data in new browser persistence. Do not leave capture automatically to navigate a result; existing unsaved/capture warnings still apply.

## Scope and work organization

Owned: play header-account.tsx and local header/footer/result-link composition; control dashboard-nav.tsx, sessions pages, history-panel.tsx, session-detail.tsx and local dashboard CSS/tests. The dashboard home content belongs to the separate overview redesign. Shared nav/component API changes, only if needed, originate in www and are re-pinned to play/control. This does not rebrand/reorganize marketing/docs navigation or merge origins/cookies.

This is a **parent delivery issue** for #303 (direct discovery), #311 (first-recording invitation) and #312 (effective availability deadline). Use their existing acceptance/data semantics as sub-work, not duplicate tickets or competing implementations. Integrate the children or reuse their verified completion; document the whole journey separately. #299 download recovery, #305 quota truth and #291/#292 completed request/deletion behavior stay owned by their existing issues. These are related regression constraints, not excuses to rebuild services.

No search, folders, recording names, playback-speed feature, local audio capture, new history service, migration or broader API-session activation. Reuse the account-owned routes and existing data. Account/settings, sign-out, Usage and legitimate API-account functions remain reachable.

## Acceptance

- Walk through capture → delayed saved result → recording list → detail → timestamp playback where audio exists → export → Back → another recording → account/settings. Show an equally truthful transcript-only path and history-off result. An unindexed result must not look immediately ready to play.
- Verify signed-out/unknown/signed-in navigation and sign-in return; active destination also remains clear on nested session routes. Keyboard/mobile navigation, Back, focus after transitions and viewport/reading context are demonstrated.
- Inspect empty/populated/long-label/transcript-only/audio-only/near-expiry/unavailable/deleted/failed-sync/failed-download states. Preserve tenant ownership and refusal behavior, conditional content actions and honest effective expiry wording.
- Verify each child criterion and overall list/detail composition at required widths. A new direct history link alone is insufficient to complete this larger task; deliver the coherent navigation and capture-to-review presentation.

## Authorities, checks and completion

Owner approved filing these three structural redesigns on 2026-10-04 after requesting larger UI/UX improvements rather than more isolated polish. Preserve the approved Transcript paper/ink identity, fonts, semantic colors, speaker shapes, readable measure, rules/indents and control states. This is ordinary layout/flow work within that identity. No rebrand, new product capability, cloud spend, commercial/storage activation or legal wording change is part of this scope. Existing availability, #93 exposure hold and consent/retention decisions remain authoritative; this is P3 later work, not a new launch gate.

Read owning AGENTS, current DECISIONS, design principles, and `.agents/skills/speechrelay-ui/SKILL.md` with flow-planning.md, copy-clarity.md, responsive-adaptation.md, failure-states.md and screenshot-critique.md. Start with a concrete state/route map and local rendered layout, then implement and critique the whole journey. Do not request a new brand choice or a routine visual approval already delegated to agents.

Personally inspect before/after at 375/768/1440px, relevant zoom and reduced motion; verify keyboard order, visible focus, focus after transitions, native Back, and loading/empty/error states. Run the owning repositories' format, lint, typecheck, full fast tests, build, text-hygiene, bundle check where defined and doctor. Control build uses DATABASE_URL=postgresql://replace-me; play also runs its existing fixture e2e. Security review applies to auth/token/tenant or data-boundary changes. Use live-checks for required signed-in production evidence with the permitted test users; fixture evidence is not OAuth, worker or storage integration proof. No destructive live check is added by this issue.

Shared files change in speechrelay-www first, then consumers are re-pinned once after supplier work; never edit vendored copies. Keep related shared-path work consecutive. Attach an acceptance-by-acceptance review, exact revisions/checks, inspected artifacts, and deployed versus local state. Close only when the larger end-to-end experience is verified, not merely because component markup changed.
