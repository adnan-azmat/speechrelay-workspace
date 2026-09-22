## Outcome

The visitor sees the result next to the action that produced it, during recording and after completion.

## Evidence and reconciliation

Audit date: 2026-09-22. Repository baseline: `f02dbfd`.

`page.tsx` supplies `staticSections`; `playground.tsx` renders it unconditionally between controls and SessionStrip/results. Personally inspected active/completed browser fixtures at all widths: at 375px Finish y≈535 and transcript heading y≈1677. Follow-up to closed #175 and review #151/#188, not a repeat of their completed work.

## Scope and owned paths

Owner: `speechrelay-play`. `src/app/page.tsx`, `src/app/playground.tsx`, `src/app/static-sections.tsx`, `src/app/page.module.css`, focused tests and e2e. No design vendor edits.

No model, inference, GPU, serving architecture, Azure arrangement, deployment, storage/access activation, or legal publication work. Do not claim another session's paths or broaden its active issue.

## Implementation specification

- Keep introduction/replay/explanations server-rendered through slots; retain #151 capture-triggered imports.
- Idle: compact value statement, mandatory sign-in/storage/two-speaker preflight, account/action, labelled recorded example, supporting explanation.
- Checking/permission/connecting/recording/finishing: controls then relevant status/SessionStrip, Session details and user transcript/export area, with no static example or marketing material between them.
- Terminal with results: outcome, transcript, unsaved notice, Copy/Download, then “Clear transcript and start over”. Explanations may follow the entire working region; do not interleave them. Terminal without text: outcome and existing retry; supporting example remains separately labelled below.
- One column at 375px, established readable width at 768/1440. No sticky overlay or new card design. Preserve speaker markers, partial text styling, scroll/follow controls, export feedback and leave guard.
- Do not auto-scroll every transcript update or take focus from a reader. Preserve established focus on user-triggered terminal headings; hide unavailable sections from tab order.

## Acceptance criteria

- DOM and visual order keep outcome/controls/progress/output contiguous in each active and terminal phase.
- Recorded example cannot be mistaken for own audio; mandatory preflight remains before permission.
- All terminal paths with text retain Copy/Download; deliberate clear remains explicit.
- Screenshots: signed-out idle, signed-in idle, active two-speaker, finishing, complete, no speech and disconnected-with-results at all widths; no overflow.

## Design and visual evidence

Read `speechrelay-www/src/design/DESIGN_PRINCIPLES.md` (or its byte-identical vendored copy). Use repository frontend-design guidance; once the scoped SpeechRelay UI skill exists, use its flow/content/adaptation/critique references as appropriate. Preserve Transcript identity, tokens, existing components, and reduced-motion behaviour. No consumer edits to `src/design/`. Any necessary shared change must be separately specified in www, committed there first, then re-pinned once in consumers after producer work finishes.

Attach and personally inspect screenshots at 375, 768, and 1440px for the states listed below. Record keyboard order, visible focus, relevant Escape/confirmation behaviour, no page overflow, and reduced motion when animated. Label each artifact local, fixture, or live. Static markup does not prove keyboard behaviour.

## Verification

Run in the owning site: `pnpm format:check`, `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm build`, `pnpm text-hygiene`, `pnpm doctor`. In control use `DATABASE_URL=postgresql://replace-me pnpm build`. Run `pnpm check-bundle` after build where available; control currently measures no dynamic dashboard routes, so its empty result is not a dashboard performance pass. Playground interaction changes also run `pnpm test:e2e`.

Add fake-browser ordering/visibility assertions for idle, active and terminal states. Inspect keyboard transcript scrolling/follow mode and copy/download. Retain 43-test fixture behaviour baseline rather than adding source-only layout assertions.

Local/fake-store/browser-fixture proof does not discharge real OAuth, live credentials, worker integration, or storage gates. No new production account, form submission, or destructive live check without its existing authorization.

## Dependencies and execution guidance

No semantic dependency. Prefer after [#203](https://github.com/adnan-azmat/speechrelay/issues/203) to serialize shared playground files; if taken independently preserve both existing and later startup states. Do not broaden #151 in review.

Medium; bounded implementation model with the owning repository reviewer.

Priority `P2` uses the existing queue meanings (P0 ship-blocker, P1 needed for launch, P2 needed to scale, P3 later). This issue does not silently amend #93's owner-approved release bar.

## Completion evidence

Attach final SHA, exact owned-path diff, actual command results, acceptance-by-acceptance reviewer findings, behavioural regression evidence, screenshots where required, and deployed versus local status. State unknowns explicitly. Recheck current issue comments and `git log -- <owned paths>` before editing and before completion. Keep live task status in this central issue; preserve linked issues' historical evidence and gates.
