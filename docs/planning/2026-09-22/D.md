## Outcome

Visitors receive truthful availability and recovery information rather than an unsupported shutdown diagnosis.

## Evidence and reconciliation

Audit date: 2026-09-22. Repository baseline: `f02dbfd`.

Control `3b1ba2e src/lib/fleet/status.ts` documents down as no 2xx within two seconds, not proof of deallocation. Play `messages.ts` and pre-acceptance close paths describe the fleet as stopped. Live read-only status returned down; no infrastructure state was inspected. Related #200/#139.

## Scope and owned paths

Owner: `speechrelay-play`. `src/lib/messages.ts`, `src/lib/fleet.ts:reportAttempt`, `src/app/playground.tsx` unavailable/close states, related tests/e2e. Control wire/probe unchanged.

No model, inference, GPU, serving architecture, Azure arrangement, deployment, storage/access activation, or legal publication work. Do not claim another session's paths or broaden its active issue.

## Implementation specification

- Use heading “The transcription service is unavailable right now.” and detail “We could not reach the service. You can try again later.” for probe-derived unavailability.
- Remove claims that resources are stopped or that the visitor’s connection cannot be involved. Keep admission refusal, unknown probe, pre-acceptance connection failure and post-acceptance disconnect distinct.
- Preserve existing retry limits and recorded example/waitlist actions; no automatic reconnect or polling.
- Bound reportAttempt to 10 seconds and abort on cleanup where applicable. It is best effort: never await it before rendering recovery, never convert recording failure to analytics/report failure, and display “counted” only after confirmed success. Do not alter the currently approved count-on-visit semantics.

## Acceptance criteria

- No failed-probe-derived message asserts knowledge of Azure state.
- A failed or hanging attempt report leaves recovery usable and never falsely confirms counting.
- Mid-session connection loss preserves transcript and cannot be relabelled as a preflight failure.
- Screenshots: down, unknown, refused, failed report and disconnected-with-output at all widths; retry and links are keyboard reachable.

## Design and visual evidence

Read `speechrelay-www/src/design/DESIGN_PRINCIPLES.md` (or its byte-identical vendored copy). Use repository frontend-design guidance; once the scoped SpeechRelay UI skill exists, use its flow/content/adaptation/critique references as appropriate. Preserve Transcript identity, tokens, existing components, and reduced-motion behaviour. No consumer edits to `src/design/`. Any necessary shared change must be separately specified in www, committed there first, then re-pinned once in consumers after producer work finishes.

Attach and personally inspect screenshots at 375, 768, and 1440px for the states listed below. Record keyboard order, visible focus, relevant Escape/confirmation behaviour, no page overflow, and reduced motion when animated. Label each artifact local, fixture, or live. Static markup does not prove keyboard behaviour.

## Verification

Run in the owning site: `pnpm format:check`, `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm build`, `pnpm text-hygiene`, `pnpm doctor`. In control use `DATABASE_URL=postgresql://replace-me pnpm build`. Run `pnpm check-bundle` after build where available; control currently measures no dynamic dashboard routes, so its empty result is not a dashboard performance pass. Playground interaction changes also run `pnpm test:e2e`.

Exercise fixture down/unknown responses, report timeout/500, pre-acceptance close and 1006 after text. Existing refusal counting/allowance tests must remain.

Local/fake-store/browser-fixture proof does not discharge real OAuth, live credentials, worker integration, or storage gates. No new production account, form submission, or destructive live check without its existing authorization.

## Dependencies and execution guidance

No hard dependency. Prefer after [#204](https://github.com/adnan-azmat/speechrelay/issues/204) for shared-path serialization. Does not change #87 or serving availability.

Medium; bounded implementation model with the owning repository reviewer.

Priority `P2` uses the existing queue meanings (P0 ship-blocker, P1 needed for launch, P2 needed to scale, P3 later). This issue does not silently amend #93's owner-approved release bar.

## Completion evidence

Attach final SHA, exact owned-path diff, actual command results, acceptance-by-acceptance reviewer findings, behavioural regression evidence, screenshots where required, and deployed versus local status. State unknowns explicitly. Recheck current issue comments and `git log -- <owned paths>` before editing and before completion. Keep live task status in this central issue; preserve linked issues' historical evidence and gates.
