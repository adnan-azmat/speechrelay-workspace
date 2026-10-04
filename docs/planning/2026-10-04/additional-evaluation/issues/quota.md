## Observed problem

The real UsageTable rendered with one synthetic expired playground grant (quota 300s, consumed 30s) says Total: "270 seconds remaining" and repeats it in the Expired row. Adding a revoked unlimited record makes the total say Unlimited. These are historical key allocations, not reusable budget on those keys or the account's lifetime allowance. Root reproduced the rendered figures at all three widths; this is a local component fixture, not a production account measurement.

`src/app/dashboard/usage-table.tsx` summarizeQuota includes every expired/revoked record and labels quota-minus-consumed as remaining; keyStatus is displayed separately. `src/lib/dashboard/usage.ts` supplies all matching records. Token issuance creates project-attributed playground keys with short expiry while enforcing a separate lifetime ledger. See browser-results.json and screenshots/usage-expired.jpg.

## Intended outcome and owned scope

Keep historical consumption and revoked/expired rows, but label historical allocation honestly and distinguish it from current usable allowance. Do not add unused issued-grant quotas together and present them as spendable account credit. An optional current playground balance must come from the authoritative existing reconciled ledger, with scope/freshness explained; a copy-only correction may suffice. API key quotas and playground lifetime budget remain distinguishable. Enforcement, grants and billing stay unchanged.

Owned: control usage-table.tsx and its tests; dashboard usage view/type/data only if needed for authoritative scope. No schema/metering pipeline change or full dashboard rewrite. Preserve membership filtering and never expose credential fields; security review if a data read changes.

## Acceptance

Cover expired consumed grants, revoked finite/unlimited records, active grant, several grants from one lifetime budget, API-only usage and empty/failed data. Historical consumption remains visible, while unavailable allocations cannot read as current credit. If ledger data is shown, compare with enforcement for reservations/released unused grants/exhaustion. Inspect responsive number/label readability without a new chart.

## Duplicate check

#191 addressed empty/failure/period reporting; #197 addressed the playground's lifetime display; #283 addresses durable consumption through deletion. None owns this displayed historical-grant balance. Do not duplicate their arithmetic/enforcement work or reopen billing #27/#34.

## Design, verification and boundaries

Owner-free follow-up; use the existing queue priority meanings. This task adds no release gate and does not reopen #93 or commercial/storage activation. Read owning AGENTS, current issue comments, relevant DECISIONS and path history before editing. Preserve Transcript identity, existing privacy/retention/consent wording, truthful access/availability and credential/tenant boundaries. No model, cloud resource, billable action, new dependency or legal publication is required by this scope.

For interface/copy work apply `.agents/skills/speechrelay-ui/SKILL.md`: flow-planning, copy-clarity, responsive-adaptation, failure-states where applicable, and screenshot-critique. Personally inspect affected states at 375/768/1440px, keyboard order/activation and visible focus. Shared design changes originate in www and are re-pinned; do not edit vendored files. Run focused meaningful tests and owning format/lint/type/test/build/hygiene/doctor checks; use the control build placeholder. Playground changes also run the existing fixture e2e. Separate fixture evidence from any required live-account proof, and record deployed versus local state.

Evidence: [additional evaluation](https://github.com/adnan-azmat/speechrelay-workspace/tree/main/docs/planning/2026-10-04/additional-evaluation). Audited site HEADs: www bf8541a, docs e581f2a, play bab5dad, control 9651bf7. Root independently checked source, relevant closed/open issue bodies and applicable rendered/probe evidence. No implementation has been performed by filing this follow-up.
