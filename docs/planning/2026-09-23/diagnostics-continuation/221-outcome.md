## Outcome — control `b8bfaae`

The playground token route's projection-failure log is now
`playground_token_projection_failed { stage, class, status? }`:

- `stage`: `transaction` (the grant transaction, which includes `reconcileLedger`'s key-store `list()`), `key_store` (the `put`) or `grant_activation`.
- `class`: a constant from `classifyFailure` in `src/lib/errors.ts` — `rejected`, `unauthorized`, `not_found`, `conflict`, `throttled`, `service_unavailable`, `network`, `database_connection|conflict|constraint|unavailable|error`, or `unknown`. It reads only typed `statusCode`/`code` fields along a `cause` chain of at most four, inside a try so a throwing getter yields `unknown`.
- `status`: only an integer 400–599 from `statusCode`.

No message, name, cause text, request, response, entity, SQL parameter or stack is read. HTTP stays the generic 500 `projection_failed`; the grant stays pending and charged; the token is still returned once, only on 201. `describeError`, `redact` and their tests are unchanged.

## Tests (deterministic fast tier)

`tests/playground.test.ts` › "projection failure diagnostics (#221)": four cases through the actual handler on PGlite, each with fixed sentinels for token, standalone secret, salt, digest, email, project, provider id and label:

1. installed `@azure/data-tables` `TableClient` over an offline transport answering the put with a 400 echoing the sentinels (real `TableKeyStore`, real SDK error) → `{ stage: "key_store", class: "rejected", status: 400 }`;
2. a thrown plain object with request/response payloads → `unknown`;
3. nested `Error` causes around `{ code: "ECONNRESET", entity }` → `network`;
4. a Drizzle-shaped wrapped error with `params:` and a SQLSTATE `40001` cause from inside the transaction → `{ stage: "transaction", class: "database_conflict" }`.

Each asserts the exact 500 body and the exact single log call, and that no sentinel, the issued token/secret, or the stored salt/digest appears in logs or body. The leak check reports names only, so a failure never prints a value.

Falsification: re-adding `...describeError(error)` to the log failed all four cases. With the exact-log assertion also removed, the SDK and nested cases still failed on the sentinel check, listing seven names and printing no values; the plain-object and SQL cases were already safe under `describeError`.

## Other callers inspected

- API key issuance (`projects/[projectId]/keys/route.ts`): the catch logs nothing, so nothing leaks, but it cannot be diagnosed either. If it gains a log, use `classifyFailure`; recorded in control `docs/TRAPS.md`.
- Revocation: no catch, so Next logs the whole error; the Merge entity carries only the key id and `revoked_at`, with no secret, salt, digest or personal data.
- Account deletion: logs `error.name` only; clean.
- `playground/account` route: still uses `describeError` around `ledgerTotals` (a key-store `list()` GET, which sends no entity, plus SQL whose bound values are stripped). Low residual risk, left unchanged.

## Review

Independent security review (the repository `security-reviewer` brief): **accept with notes**. Both notes were applied: the stage was renamed from `ledger` to `transaction`, and the test now asserts the token spy and key row exist, so the leak check cannot pass vacuously.

## Checks

- Clean-checkout receipt at `b8bfaae`: all five required checks pass (format, lint, typecheck, test, build). The pre-review-note full run was 48 files / 408 tests; after the notes, the changed files ran 20/20.
- Pushed to control `main` `b8bfaae`: GitHub CI success, Dependency audit success, Vercel production deployment success.

Fixture evidence only: this proves nothing about live logs, the worker or deployed storage. API access stays closed and #107 stays held.
