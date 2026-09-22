## Outcome

Settings distinguish a future retention preference from currently available recording storage.

## Evidence and reconciliation

Audit date: 2026-09-22. Repository baseline: `3b1ba2e`.

`contentStorageIsLive()` gates history presentation; `dashboard/settings/page.tsx` passes no availability context to retention/erasure panels. Their current copy describes stored sessions in present tense. #107 keeps new storage unavailable; #104/#183 cleanup must remain usable.

## Scope and owned paths

Owner: `speechrelay-control`. `src/app/dashboard/settings/page.tsx`, `retention-panel.tsx`, `settings/erasure-panel.tsx`, focused settings/render tests; reuse `src/lib/content-blob.ts:contentStorageIsLive`.

No model, inference, GPU, serving architecture, Azure arrangement, deployment, storage/access activation, or legal publication work. Do not claim another session's paths or broaden its active issue.

## Implementation specification

- Read the existing server-only contentStorageIsLive boolean and pass it as a presentation prop; never infer availability from credentials or change the environment.
- When false, state “Session storage is not available yet. Changing this preference does not start storing recordings.” Label retention as the preference for when storage becomes available; keep Off/7/30/90 choices and current saved defaults.
- Keep erasure/account deletion available for legacy data. Explain that existing saved data can still be erased and physical deletion may remain pending; do not promise no legacy content exists.
- When true retain approved retention behaviour: lowering applies to prior content; raising does not extend it. Do not rewrite published privacy/DPA durations.
- Preserve account-first settings hierarchy and existing secondary organization/project section; no new organization management. Reuse region/controls and mutation states from current code (adopt [#206](https://github.com/adnan-azmat/speechrelay/issues/206) if landed).

### Fixed availability interface

SettingsPage reads `contentStorageIsLive()` once and passes `storageLive: boolean` to RetentionPanel and ErasurePanel props. Client panels never inspect environment variables. This flag affects explanatory presentation only: it must not short-circuit erasure/account-deletion API calls or fabricate a completed physical deletion without a configured client.

Keep all existing playground and project retention selectors available in both flag states. When false, label project controls “API retention preference” and keep the existing project names for ownership context; do not hide projects, alter API_ACCESS_PLAN_CODES, or imply that editing a preference grants API access. Account section, sign-out and account deletion remain as currently available. Prefer implementation after #206; if taken independently retain current request interfaces until #206 lands.

The owning reviewer must apply frontend-design and the vendored DESIGN_PRINCIPLES. Fixture coverage proves flag-dependent copy and actionable pending/error states only, never physical Blob deletion.

## Acceptance criteria

- Storage-off render never implies a new recording is saved or that a preference activates storage.
- Both flag values permit legacy cleanup and retain all fixed retention choices.
- Empty-project, failed-load, save-pending/success and deletion-pending/error states remain readable and operable at all widths.

## Design and visual evidence

Read `speechrelay-www/src/design/DESIGN_PRINCIPLES.md` (or its byte-identical vendored copy). Use repository frontend-design guidance; once the scoped SpeechRelay UI skill exists, use its flow/content/adaptation/critique references as appropriate. Preserve Transcript identity, tokens, existing components, and reduced-motion behaviour. No consumer edits to `src/design/`. Any necessary shared change must be separately specified in www, committed there first, then re-pinned once in consumers after producer work finishes.

Attach and personally inspect screenshots at 375, 768, and 1440px for the states listed below. Record keyboard order, visible focus, relevant Escape/confirmation behaviour, no page overflow, and reduced motion when animated. Label each artifact local, fixture, or live. Static markup does not prove keyboard behaviour.

## Verification

Run in the owning site: `pnpm format:check`, `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm build`, `pnpm text-hygiene`, `pnpm doctor`. In control use `DATABASE_URL=postgresql://replace-me pnpm build`. Run `pnpm check-bundle` after build where available; control currently measures no dynamic dashboard routes, so its empty result is not a dashboard performance pass. Playground interaction changes also run `pnpm test:e2e`.

Use existing settings/page rendering tests with both flag values and fixture states. Run full control checks. Live storage-on proof remains #107; no activation for screenshots.

Local/fake-store/browser-fixture proof does not discharge real OAuth, live credentials, worker integration, or storage gates. No new production account, form submission, or destructive live check without its existing authorization.

## Dependencies and execution guidance

No hard dependency. Prefer after [#206](https://github.com/adnan-azmat/speechrelay/issues/206) to serialize panel edits. #107 blocks live storage activation, not truthful storage-off presentation.

Medium; bounded implementation model with the owning repository reviewer.

Priority `P2` uses the existing queue meanings (P0 ship-blocker, P1 needed for launch, P2 needed to scale, P3 later). This issue does not silently amend #93's owner-approved release bar.

## Completion evidence

Attach final SHA, exact owned-path diff, actual command results, acceptance-by-acceptance reviewer findings, behavioural regression evidence, screenshots where required, and deployed versus local status. State unknowns explicitly. Recheck current issue comments and `git log -- <owned paths>` before editing and before completion. Keep live task status in this central issue; preserve linked issues' historical evidence and gates.
