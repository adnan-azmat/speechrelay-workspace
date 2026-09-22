## Outcome

A lost response cannot falsely reassure a user that retention or deletion did not change, and expired authentication has an actionable recovery path.

## Evidence and reconciliation

Audit date: 2026-09-22. Repository baseline: `3b1ba2e`.

`dashboard/requests.ts` collapses failed HTTP/network outcomes to null. `retention-panel.tsx`, `settings/erasure-panel.tsx` and `settings/account-deletion-panel.tsx` claim previous value unchanged/Nothing was changed. A response can be lost after commit. Existing GET retention and GET erasure status can reconcile. Linked #104/#183; no live destructive operation performed.

## Scope and owned paths

Owner: `speechrelay-control`. `src/app/dashboard/requests.ts`, retention and both deletion panels, `tests/dashboard-requests.test.tsx` and focused settings/content/account-deletion tests. Existing handlers read-only references unless a separately evidenced bug requires follow-up.

No model, inference, GPU, serving architecture, Azure arrangement, deployment, storage/access activation, or legal publication work. Do not claim another session's paths or broaden its active issue.

## Implementation specification

- Add discriminated client result types: success, authentication-required, known rejection, uncertain outcome. Bound fetch plus body reading to 10 seconds; abort on unmount. Preserve per-action response schemas; do not treat a 204 as valid where the endpoint requires JSON.
- 401 is authentication-required. Only known pre-mutation 400/403 and account-deletion organization_members 409 are definite rejection. Network failure, timeout, 5xx and malformed success body are uncertain, not rollback.
- Copy: “We could not confirm whether this request completed. Check the current state before trying again.” Use operation-specific subject where clearer. Never emit “Nothing was changed” for an uncertain result.
- Retention: automatically attempt one bounded GET /api/settings/retention after uncertainty; show confirmed current values on success, without claiming the original PUT caused them. If readback fails, keep previous values visibly unconfirmed and offer “Check current settings”. Do not silently resubmit the PUT.
- Erasure: one bounded GET /api/account/content-erasure. pending means hidden/deletion pending; complete means no erasure currently pending, not proof that this POST succeeded. Offer explicit reconfirmed retry, never automatic destructive POST.
- Account deletion has no status GET. Offer “Reload to check account” using ordinary same-origin reload, not OAuth/account recreation. If still signed in, an explicitly confirmed DELETE retry uses the existing idempotent backend. An unauthenticated response does not itself prove deletion.
- On 401 link to the established /signin?callbackUrl=/dashboard/settings flow; preserve same-origin redirect allowlist. Single-flight protection must cover same-tick double clicks and reconciliation. Do not broaden ownership or change durable deletion semantics.

### Fixed client result contract and reconciliation transitions

Use `MutationResult<T> = {kind: "success"; value: T} | {kind: "authentication-required"} | {kind: "rejected"; code: string; status: number} | {kind: "uncertain"; reason: "timeout" | "network" | "server" | "invalid-response"}`. Keep existing operation-specific success values: retention RetentionSeconds, erasure pending/complete, account deletion deleted/pending/blocked payloads. Preserve organization_members as the existing account blocked result. Do not retain raw response bodies or render arbitrary server messages; map known codes to existing safe copy. Known rejected code defaults to request_rejected when a definite pre-write status lacks a valid code. Parse and validate success shapes, not a type assertion alone.

The first mutation has a10-second budget. On uncertain retention/erasure result, release the mutation busy label, enter checking state and perform exactly one GET with its own10-second budget. Keep that operation’s controls disabled through this single readback; singleFlight covers the combined operation. A failed readback releases controls to an explicit unknown state and a Check current state action; it does not loop. Clear pending in finally, invalidate callbacks on unmount and keep selected/confirmed values separate.

Retention readback always adopts the server’s validated current settings, even if different from the submitted selection. Say “Current settings loaded. We could not confirm your earlier change.” Erasure pending says “Deletion is pending. Stored files may still be being removed.” Erasure complete after an uncertain POST says “No erasure is currently pending. We could not confirm whether your earlier request completed.” It is not an “erased” receipt. Fresh explicit erasure requires confirmation again.

Account reload uses window.location.reload(), with no deleted=1 query or sign-in side effect. The server’s normal authenticated settings/unauthenticated redirect decides what renders. If authenticated, explicit DELETE-confirmed retry remains available. If unauthenticated, show the existing sign-in experience without claiming deletion succeeded. For401 recovery construct `/signin?` plus `new URLSearchParams({callbackUrl: "/dashboard/settings"})`; never accept a callback from server error content.

Keep focus on a mounted action during asynchronous reconciliation and announce status once; do not repeatedly steal focus. When confirmation is cancelled, restore its initiating button. After an error removes the focused action, focus the error heading/region with tabindex=-1. Screenshots cannot prove the POST committed: simulate commit state in the injected fetch harness, then reject its response.

## Acceptance criteria

- Simulate mutation commit then response loss: UI never says unchanged; readback reflects current server state where available.
- 401, rejection, 500, malformed response, timeout and successful responses yield distinct actionable states; controls never stay pending indefinitely.
- No automatic destructive retry; double click produces one request. Explicit account retry preserves DELETE confirmation and organization-member blocker.
- Screenshots: retention readback success/failure, erasure pending/unknown, account unknown/blocked, expired session at all widths. Status/alerts announce once; confirmation cancellation restores focus.

## Design and visual evidence

Read `speechrelay-www/src/design/DESIGN_PRINCIPLES.md` (or its byte-identical vendored copy). Use repository frontend-design guidance; once the scoped SpeechRelay UI skill exists, use its flow/content/adaptation/critique references as appropriate. Preserve Transcript identity, tokens, existing components, and reduced-motion behaviour. No consumer edits to `src/design/`. Any necessary shared change must be separately specified in www, committed there first, then re-pinned once in consumers after producer work finishes.

Attach and personally inspect screenshots at 375, 768, and 1440px for the states listed below. Record keyboard order, visible focus, relevant Escape/confirmation behaviour, no page overflow, and reduced motion when animated. Label each artifact local, fixture, or live. Static markup does not prove keyboard behaviour.

## Verification

Run in the owning site: `pnpm format:check`, `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm build`, `pnpm text-hygiene`, `pnpm doctor`. In control use `DATABASE_URL=postgresql://replace-me pnpm build`. Run `pnpm check-bundle` after build where available; control currently measures no dynamic dashboard routes, so its empty result is not a dashboard performance pass. Playground interaction changes also run `pnpm test:e2e`.

Add injected-fetch tests plus component behaviour tests; keep ownership negatives and backend idempotency tests. Exercise GET reconciliation failures independently of POST outcomes. Fixture browser checks require no real deletion.

Local/fake-store/browser-fixture proof does not discharge real OAuth, live credentials, worker integration, or storage gates. No new production account, form submission, or destructive live check without its existing authorization.

## Dependencies and execution guidance

No hard dependency or owner input. Recheck shared-path ownership before claiming.

Medium/high; strong application implementer, owning reviewer and security reviewer. No public API or schema change required.

Priority `P1` uses the existing queue meanings (P0 ship-blocker, P1 needed for launch, P2 needed to scale, P3 later). This issue does not silently amend #93's owner-approved release bar.

## Completion evidence

Attach final SHA, exact owned-path diff, actual command results, acceptance-by-acceptance reviewer findings, behavioural regression evidence, screenshots where required, and deployed versus local status. State unknowns explicitly. Recheck current issue comments and `git log -- <owned paths>` before editing and before completion. Keep live task status in this central issue; preserve linked issues' historical evidence and gates.
