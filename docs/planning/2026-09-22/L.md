## Outcome

Before commercial key access opens, issuance and revocation have an evidence-backed recovery design for partial external writes.

## Evidence and reconciliation

Audit date: 2026-09-22. Repository baseline: `3b1ba2e`.

`src/app/api/projects/[projectId]/keys/route.ts` explicitly notes SQL COMMIT failure after KeyStore.put can leave an authenticating store record without api_keys ownership. Current API issuance is disabled by apiAccessForPlan. Inspect playground projection separately: its reservation/expiry semantics are not identical. Linked #34/#87/#190.

## Scope and owned paths

Owner: `speechrelay-control`. Discovery only: issuance/revocation handlers, keystore implementations, playground-ledger, existing tests; design document and implementation issues. No real keys, external store changes, workers or API activation.

No model, inference, GPU, serving architecture, Azure arrangement, deployment, storage/access activation, or legal publication work. Do not claim another session's paths or broaden its active issue.

## Implementation specification

- Inject store failure, store success then SQL commit failure, ambiguous put result, failed revocation, repeated retry and account deletion racing issuance in an offline harness.
- Determine what orphan records are usable without a returned plaintext token; separate operational inconsistency from demonstrated exploitability.
- Specify usable-before-response, idempotency and ownership rules for both issuance surfaces. Never persist plaintext or recover it after issuance.
- Determine how a repair intent survives the very database failure it repairs before proposing an outbox. Compare supported store lookup/revocation capabilities; identify any missing application interface explicitly.
- Deliver a reviewed transaction/repair state machine, safe additive migration and rollback ordering if needed, redacted diagnostic fields, and bounded implementation follow-ups. Do not silently turn a proposed design into authorization to enable paid/API access.

### Failure matrix and compatibility deliverable

Use a standalone offline harness/proxy around existing transaction/store interfaces to inject “put wrote then threw” and “COMMIT failed after put”; if a seam is absent, specify the minimal future test seam explicitly and label the scenario unexecuted until demonstrated. Do not change production handlers merely to conduct this discovery.

Compare store-first compensation, database-first pending projection and inventory reconciliation. The current KeyStore supports put/revoke/list, not arbitrary lookup/delete; decide whether bounded inventory is sufficient and document cost/limits. Never add synchronous worker-admission changes. Write separate API and playground state machines; playground reservation/expiry behaviour is preserved unless a later explicitly reviewed task changes it.

Account deletion must win over new issuance once its deletion marker is established; completed deletion must leave no usable unrevoked projected credential. Specify linearization/repair behaviour around that invariant. Compare any chosen migration with the current journal/schema level15, rechecking before implementation; provide additive rollout and rollback order, or say no schema change is needed with evidence. All fixtures use fake credentials and API_ACCESS_PLAN_CODES remains empty in the live application. No real token or permission is created.

## Acceptance criteria

- Every failure boundary has a reproducible offline outcome and specified recovery/unknown state.
- Repair cannot widen permissions or resurrect a revoked/deleting account’s credential.
- Follow-ups state safe release ordering and no-secret assertions; unresolved interface decisions block implementation.

## Design and visual evidence

No visual change required; do not modify application UI.

## Verification

This is a documentation/discovery task. Run `pnpm doctor` and `pnpm text-hygiene` in control, plus the targeted offline checks below when they supply evidence; do not run production builds or write check receipts merely for this design document.

Run relevant existing integration/file-store/table-store/playground-ledger/account-deletion tests offline as needed; list exact subset used in discovery report. No network store or production account required. Markdown-only design does not require product build.

Local/fake-store/browser-fixture proof does not discharge real OAuth, live credentials, worker integration, or storage gates. No new production account, form submission, or destructive live check without its existing authorization.

## Dependencies and execution guidance

No dependency for offline discovery. Schedule in later commercial-readiness milestone; actual access stays held. This is not part of the first current-product sequence.

Medium/high discovery; strong application/security designer plus independent security review.

Priority `P2` uses the existing queue meanings (P0 ship-blocker, P1 needed for launch, P2 needed to scale, P3 later). This issue does not silently amend #93's owner-approved release bar.

## Completion evidence

Attach final SHA, exact owned-path diff, actual command results, acceptance-by-acceptance reviewer findings, behavioural regression evidence, screenshots where required, and deployed versus local status. State unknowns explicitly. Recheck current issue comments and `git log -- <owned paths>` before editing and before completion. Keep live task status in this central issue; preserve linked issues' historical evidence and gates.
