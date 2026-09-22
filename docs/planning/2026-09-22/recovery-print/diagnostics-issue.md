## Outcome

Key projection failure logs identify a bounded failure class without serializing credential records or personal attribution from SDK errors.

## Verified evidence

#213 discovery at control `a011dd7`/`f5d83c4`: actual playground handler test injects a store error containing its outgoing entity. The handler returns a generic 500 and does not leak the generated plaintext token into SQL/status/logs, but `describeError` passes the entity's salt/digest and project/label metadata to console.error. Installed Azure SDK 400 response with an entity-shaped error payload reproduces the same unsafe message through the actual TableKeyStore adapter. This is offline evidence; no real log leak or attacker access to logs is established.

Reproduce: workspace `docs/planning/2026-09-22/recovery-print/adapter.test.ts` and `concurrency.test.ts`. The standalone PostgreSQL case is outside the fast tier; port the relevant diagnostic regression to PGlite/fake SDK boundaries, not a new real-server test dependency.

## Scope

Control key projection error boundary: `src/app/api/playground/token/route.ts`, a small context-specific helper if needed, relevant tests. Inspect API issuance/revocation and account-deletion diagnostic callers for the same risk before choosing exact helper ownership. Do not weaken unrelated useful error logging globally or alter status/HTTP behavior, SQL, projection ordering, schema, entitlement, worker or key contract. No new dependency or UI changes. Keep API access closed and #107 held.

## Acceptance

- Log only a fixed allowlisted class and safe numeric status where justified; no raw error message/name, cause, request, response, entity, SQL parameters or stack payload. Unknown failures retain a useful constant class.
- Inject SDK/SQL/plain-object/nested error payloads carrying fixed sentinels for token, standalone secret, salt/digest, email, project, provider id and label. Capture actual handler diagnostics and prove every sentinel absent; do not print sentinels on failed assertions.
- HTTP remains generic and tokens remain once-only. Normal success and existing failure semantics unchanged. Existing token redaction tests remain intact; do not expand regular expressions indefinitely in place of an allowlisted boundary.
- Independent security review with negative ownership/secret handling checks. Full format/lint/typecheck/test/build/hygiene/bundle and clean receipt; fixture evidence is not live log/worker proof.

Ready engineering repair, separate from #217/#218's blocked recovery/quiescence implementation. Standing reviewed-push permission applies; no cloud, storage/API activation or live account checks.
