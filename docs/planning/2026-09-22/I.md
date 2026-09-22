# Connect pricing directly to the currently available playground

## Outcome

A pricing visitor can start evaluating the free product without treating planned API pricing as current access.

## Evidence and reconciliation

Audit date: 2026-09-22. Repository baseline: `1ca0fa9`.

`src/lib/pricing.ts` and /pricing render Available now without a local playground CTA; live screenshots show planned pricing and waitlist dominate next actions. Follow-up to closed #116. Owner feedback on 2026-09-22 explicitly requests a stronger pricing page; revise the page layout within existing Transcript principles and approved commercial terms.

## Scope and owned paths

Owner: `speechrelay-www`. `src/lib/pricing.ts`, `src/app/pricing/page.tsx`, existing pricing CSS only if needed, focused pricing/content tests.

No model, inference, GPU, serving architecture, Azure arrangement, deployment, storage/access activation, or legal publication work. Do not claim another session's paths or broaden its active issue.

## Implementation specification

- Keep Available now first with the free two-speaker description and “Try the free playground” linking to the existing PLAYGROUND_URL.
- Beside the action reuse approved sign-in/limited-use/limited-availability copy; no new fixed usage claim or analytics.
- Planned API price, price caveat, billing definition and waitlist stay a separate secondary section. Do not change $0.90/audio-hour or approved future four-speaker offer.
- One filled primary action; waitlist secondary. Stack prose/action naturally at375; established readable width at768/1440. Reuse shared button/link tokens; no new auth state on www.

## Acceptance criteria

- Available-now section links directly to current playground and states sign-in/limited availability.
- Planned terms are unmistakably future, with existing caveats intact.
- Keyboard order follows content; CTA has visible focus and accessible name. Screenshots at all widths; this static task has no loading/error state to invent.

## Design and visual evidence

Read `speechrelay-www/src/design/DESIGN_PRINCIPLES.md` (or its byte-identical vendored copy). Use repository frontend-design guidance; once the scoped SpeechRelay UI skill exists, use its flow/content/adaptation/critique references as appropriate. Preserve Transcript identity, tokens, existing components, and reduced-motion behaviour. No consumer edits to `src/design/`. Any necessary shared change must be separately specified in www, committed there first, then re-pinned once in consumers after producer work finishes.

Attach and personally inspect screenshots at 375, 768, and 1440px for the states listed below. Record keyboard order, visible focus, relevant Escape/confirmation behaviour, no page overflow, and reduced motion when animated. Label each artifact local, fixture, or live. Static markup does not prove keyboard behaviour.

## Verification

Run in the owning site: `pnpm format:check`, `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm build`, `pnpm text-hygiene`, `pnpm doctor`. In control use `DATABASE_URL=postgresql://replace-me pnpm build`. Run `pnpm check-bundle` after build where available; control currently measures no dynamic dashboard routes, so its empty result is not a dashboard performance pass. Playground interaction changes also run `pnpm test:e2e`.

Run existing pricing/content/links tests and standard www checks; inspect /pricing screenshots and keyboard. Do not submit waitlist or create accounts.

Local/fake-store/browser-fixture proof does not discharge real OAuth, live credentials, worker integration, or storage gates. No new production account, form submission, or destructive live check without its existing authorization.

## Dependencies and execution guidance

No hard dependency or owner input. Recheck shared-path ownership before claiming.

Small; bounded UI/content implementer and www reviewer.

Priority `P2` uses the existing queue meanings (P0 ship-blocker, P1 needed for launch, P2 needed to scale, P3 later). This issue does not silently amend #93's owner-approved release bar.

## Completion evidence

Attach final SHA, exact owned-path diff, actual command results, acceptance-by-acceptance reviewer findings, behavioural regression evidence, screenshots where required, and deployed versus local status. State unknowns explicitly. Recheck current issue comments and `git log -- <owned paths>` before editing and before completion. Keep live task status in this central issue; preserve linked issues' historical evidence and gates.


## Owner-directed refinement — 2026-09-22

The owner said the pricing page is not good enough and asked for substantive small improvements across pages. This task now includes a cohesive pricing-page presentation pass, not only adding a link. Commercial terms and launch gates remain unchanged.

Use a short introduction “Start with the free playground.” followed by two clearly separated offer sections: “Free playground” with “Available now”, and “API access” with “Planned — not open yet”. Give the free offering the first and strongest action. Explain the two-speaker limit, Google/GitHub sign-in and limited service availability using the existing approved vocabulary. Keep the planned four-speaker playground upgrade separate from what is free today.

Present the planned $0.90 USD per audio-hour as a subordinate future offer with the price-change caveat immediately adjacent; retain the processed-audio billing definition and up-to-four-speakers inclusion. The API waitlist is a text/secondary action within that same planned section, avoiding a third repeated “not open” block. Reuse existing typography, rules, space and button tokens; no price calculator, invented free quota, feature comparison table, decorative cards, discounts or purchase flow.

At 375px use one reading column, wrapping every action and explanation naturally. At 768/1440 retain one clear reading order and use space/type to distinguish availability from price. CSS may use a label/content grid at larger widths if it improves scanability, but no reorder that diverges from keyboard order. Inspect actual rendered screenshots at all three widths and critique hierarchy, spacing, content usefulness and action prominence, not just overflow. Preserve all prior acceptance and negative access/claim tests; update structural tests to prove the revised offer hierarchy rather than pinning obsolete headings.
