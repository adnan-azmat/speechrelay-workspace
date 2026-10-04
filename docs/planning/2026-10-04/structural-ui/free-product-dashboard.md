## User-visible outcome

The dashboard home answers what a user can do today: start a playground session, return to saved work, understand free allowance and manage recording preferences. Organization/project selection and API-key administration remain accessible but stop dominating the default free-account landing page while API access is closed.

## Evidence and current baseline

Current control src/app/dashboard/page.tsx renders NextStep, scope switchers and API keys as its main body. API access is checked server-side, so the controls can be correctly disabled while still defining the page's hierarchy. There are existing sessions/settings routes and an authoritative playground allowance read in api/playground/account/route.ts using resolvePlaygroundAccount/ledgerTotals. This recommendation is source/journey review; no new signed-in home screenshot or usability metric is claimed. Recheck current HEAD b788df5 and any later #305 changes before implementation.

## Intended composition and state behavior

- Lead with a useful free-product home: primary Open playground action where configured, a clear route to recordings and a compact truthful account-allowance/storage summary with settings access. For a returning account, relevant recent saved work may support this section if the existing bounded history read can supply it; a sessions destination suffices if a preview would require another sync or expensive read. Do not add a new history ingestion pass just to populate the home.
- Present allowance from the existing authoritative account arithmetic. Never infer lifetime balance by adding issued-key quotas. Preserve null/unknown versus exhausted/unlimited meanings; no guessed zero, automatic grant/token or extra attempt. Display uncertainty when a summary cannot be read. Reuse/factor the existing read-only helper rather than making a server route call itself or adding another ledger formula. Include meaningful freshness/context without an artificial live countdown.
- Show recording preferences only from known settings and retain approved history-off/storage-unavailable/retention semantics. A summary links to existing settings rather than creating a second save form. Do not promise immediate recording availability or always-on microphone service.
- Move organization/project/key controls into a clearly secondary API-account section or existing accessible destination, retaining selected scopes, old links and server access gates. Explain closed API access and retain the waitlist path. When access is genuinely open, existing key administration remains functional and discoverable. No new API unlock, plan, purchase or subscription feature.
- Account identity remains in shared chrome. Keep one primary action, readable sections/rules and existing type roles rather than a grid of decorative metric cards or charts. Missing provisioning/account data retains its specific recovery; layout simplification cannot bypass tenancy/auth checks.

## Scope and coordination

Owned: control dashboard/page.tsx, next-step.tsx, local dashboard CSS, minimal authenticated server-side summary/data helpers and tests if needed. Preserve KeysPanel/ScopeSwitcher and scope-query behavior; refactor their placement only as required. The recordings parent owns primary navigation labels/structure and list/detail layout; coordinate consecutive work on common dashboard files. Shared changes, if justified, follow supplier-first pinning.

This is new page-level composition work, not a repeat of #305's usage-table correction, #303 navigation shortcut or closed #189's next-step link. Link their verified outcomes where relevant. #34 is the broad commercial dashboard epic; this owner-free free-product presentation does not activate its billing/plan features. No schema/migration, new credential surface, polling, ingestion cron or analytics work is required.

## Acceptance

- Compare current and redesigned home at required widths using first-time, returning-with-recordings, history-off, exhausted, unknown-summary, missing account/provisioning and API-enabled/disabled fixtures. Users can identify the available next action and reach recordings/settings without working through key setup.
- Verify displayed allowance against existing account arithmetic for reservations, expired/released grants and consumed lifetime use; unknown/null remains honest. Rendering/refreshing the home issues no token/grant, records no attempt and performs no automatic storage change. Additional reads are bounded and avoid repeated synchronization.
- Existing organization/project selection, usage links, key inventory/actions when enabled, API closed notice/waitlist, settings and auth recovery remain usable; old route/query links still work. Membership filters and credential protection remain unchanged, with security review for any changed data read.
- Provide a full keyboard and rendered critique demonstrating a materially different free-product hierarchy. Merely adding another Open playground button above the same key-led screen does not complete this redesign.

## Authorities, checks and completion

Owner approved filing these three structural redesigns on 2026-10-04 after requesting larger UI/UX improvements rather than more isolated polish. Preserve the approved Transcript paper/ink identity, fonts, semantic colors, speaker shapes, readable measure, rules/indents and control states. This is ordinary layout/flow work within that identity. No rebrand, new product capability, cloud spend, commercial/storage activation or legal wording change is part of this scope. Existing availability, #93 exposure hold and consent/retention decisions remain authoritative; this is P3 later work, not a new launch gate.

Read owning AGENTS, current DECISIONS, design principles, and `.agents/skills/speechrelay-ui/SKILL.md` with flow-planning.md, copy-clarity.md, responsive-adaptation.md, failure-states.md and screenshot-critique.md. Start with a concrete state/route map and local rendered layout, then implement and critique the whole journey. Do not request a new brand choice or a routine visual approval already delegated to agents.

Personally inspect before/after at 375/768/1440px, relevant zoom and reduced motion; verify keyboard order, visible focus, focus after transitions, native Back, and loading/empty/error states. Run the owning repositories' format, lint, typecheck, full fast tests, build, text-hygiene, bundle check where defined and doctor. Control build uses DATABASE_URL=postgresql://replace-me; play also runs its existing fixture e2e. Security review applies to auth/token/tenant or data-boundary changes. Use live-checks for required signed-in production evidence with the permitted test users; fixture evidence is not OAuth, worker or storage integration proof. No destructive live check is added by this issue.

Shared files change in speechrelay-www first, then consumers are re-pinned once after supplier work; never edit vendored copies. Keep related shared-path work consecutive. Attach an acceptance-by-acceptance review, exact revisions/checks, inspected artifacts, and deployed versus local state. Close only when the larger end-to-end experience is verified, not merely because component markup changed.
