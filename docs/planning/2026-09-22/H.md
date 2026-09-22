## Outcome

A reader can choose evaluation versus integration and find every topic on a phone without horizontal hunting.

## Evidence and reconciliation

Audit date: 2026-09-22. Repository baseline: `619fb8a`.

`content/home.ts` Getting a key introduces fleet operator credentials. `components/docs-nav.tsx` and CSS render horizontally clipped groups at 375px, verified in live screenshots. Follow-up to #121/#181, preserving their working links/current-page marker.

## Scope and owned paths

Owner: `speechrelay-docs`. `src/lib/content/home.ts`, `src/lib/nav.ts` if needed, `src/components/docs-nav.tsx`, `docs-nav.module.css`, focused nav/content tests.

No model, inference, GPU, serving architecture, Azure arrangement, deployment, storage/access activation, or legal publication work. Do not claim another session's paths or broaden its active issue.

## Implementation specification

- Overview starts with two explicitly named paths: “Try the playground” (current free Google/GitHub gated two-speaker evaluation) and “Integrate with the API” (authorized access required, API not open, waitlist link). Keep operator credentials under “Operator reference”.
- Below 48rem use a native details/summary “Documentation topics — <current topic>” containing existing grouped links vertically. Native disclosure leaves links available without JS; enhance Escape to close and focus summary when open. Preserve aria-current on the link. Closing via summary uses native keyboard behaviour.
- At 48rem and above render the established expanded grouped navigation. All topics remain ordinary anchors in existing order; no duplicate visible navigation or duplicate focus targets.
- Keep current label visible when collapsed. No search, versioning, framework, new auth or route renaming. Preserve existing previous/next links and anchors.

## Acceptance criteria

- At 375px a keyboard user opens topics, reaches every route, sees current page and closes with focus restored. No horizontal hunting or overflow.
- At 768/1440 the groups remain expanded and usable, with exactly one aria-current page.
- Overview does not imply current public key issuance. Screenshots: overview, quickstart and later /endpoints topic, disclosure closed/open; no-JS navigation works.

## Design and visual evidence

Read `speechrelay-www/src/design/DESIGN_PRINCIPLES.md` (or its byte-identical vendored copy). Use repository frontend-design guidance; once the scoped SpeechRelay UI skill exists, use its flow/content/adaptation/critique references as appropriate. Preserve Transcript identity, tokens, existing components, and reduced-motion behaviour. No consumer edits to `src/design/`. Any necessary shared change must be separately specified in www, committed there first, then re-pinned once in consumers after producer work finishes.

Attach and personally inspect screenshots at 375, 768, and 1440px for the states listed below. Record keyboard order, visible focus, relevant Escape/confirmation behaviour, no page overflow, and reduced motion when animated. Label each artifact local, fixture, or live. Static markup does not prove keyboard behaviour.

## Verification

Run in the owning site: `pnpm format:check`, `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm build`, `pnpm text-hygiene`, `pnpm doctor`. In control use `DATABASE_URL=postgresql://replace-me pnpm build`. Run `pnpm check-bundle` after build where available; control currently measures no dynamic dashboard routes, so its empty result is not a dashboard performance pass. Playground interaction changes also run `pnpm test:e2e`.

Existing nav/link parity tests plus actual browser keyboard checks and no-JS inspection. Do not add Playwright dependency to this static repository; use available external browser harness.

Local/fake-store/browser-fixture proof does not discharge real OAuth, live credentials, worker integration, or storage gates. No new production account, form submission, or destructive live check without its existing authorization.

## Dependencies and execution guidance

No hard dependency; prefer after [#208](https://github.com/adnan-azmat/speechrelay/issues/208) for coherent docs session. Preserve #194 decision to omit search.

Medium; bounded implementation model with the owning repository reviewer.

Priority `P2` uses the existing queue meanings (P0 ship-blocker, P1 needed for launch, P2 needed to scale, P3 later). This issue does not silently amend #93's owner-approved release bar.

## Completion evidence

Attach final SHA, exact owned-path diff, actual command results, acceptance-by-acceptance reviewer findings, behavioural regression evidence, screenshots where required, and deployed versus local status. State unknowns explicitly. Recheck current issue comments and `git log -- <owned paths>` before editing and before completion. Keep live task status in this central issue; preserve linked issues' historical evidence and gates.
