# #217: a durable replacement-cleanup intent (proposal)

Session 15, 2026-09-26. A proposal for review and an owner migration
authorization. Nothing here is committed to `speechrelay-control`, and no
migration has been applied. The SQL beside this file
(`0016_key_projections.sql`) was replayed offline on a populated level-16
PGlite database (below).

## The defect it closes

Read at control `b016526`:

- The playground token route commits the `api_keys` row and a `pending` grant,
  then calls `put`, which is an Azure Table **Replace** upsert.
- Account deletion commits its marker, revokes each key in the store (a
  **Merge** of `revoked_at`, which creates a revocation-only row when the key
  is absent), and at finalization **deletes** the playground key's `api_keys`
  and grant rows.
- So a token request paused between its commit and its `put` can publish its
  record after deletion revoked it: Replace overwrites the revocation-only
  row with an unrevoked credential. By then the database may hold no row for
  the key at all, so nothing will ever revoke it. The API route has the same
  shape (insert, then `put` inside the same transaction) but refuses issuance
  today (#190).

Two things are missing: a record of every key that may be in the store, which
survives deletion, and a store write that cannot overwrite a revocation.

## The design

### One row per key id, never cascaded: `key_projections`

| column | meaning |
|---|---|
| `key_id` | primary key; the store's row key |
| `surface` | `api` or `playground` |
| `state` | `prepared`, `active`, `revoke_pending`, `revoked` |
| `owner_user_id`, `project_id` | who deletion must find it by; **no foreign key**, cleared when the owner's deletion finishes |
| `revoke_stamp` | the `revoked_at` string to write, fixed once so every retry writes the same value; set exactly when the state is `revoke_pending` or `revoked` (a check constraint) |
| `attempts`, `next_attempt_at`, `last_error_class` | retry bookkeeping; the error class is `classifyFailure`'s fixed class, never a message |
| `created_at`, `updated_at` | |

No token, secret, salt, digest, label or record payload. The key id is already
in `api_keys` and the store.

### States and transitions

```
            createOnce ok, no deletion marker
 prepared ─────────────────────────────────────► active
    │                                              │
    │ createOnce failed, ambiguous or 409;         │ member revokes;
    │ deletion marker seen; request abandoned      │ account deletion
    ▼                                              ▼
 revoke_pending ◄──────────────────────────────────┘
    │ store revoke acknowledged
    ▼
 revoked   (terminal; the row stays as the fence)
```

- **Nothing leaves `revoked`**, and no transition goes back to `prepared` or
  `active`. A key id is never published twice.
- **Every failure resolves to revocation.** A `prepared` key whose publication
  failed, or whose outcome is unknown, is revoked rather than retried. The
  store's revoke of an absent key writes a revocation-only row, which is
  harmless and blocks a late create.
- **Abandoned requests.** A row still `prepared` well past the token route's
  maximum run time (proposed: 15 minutes) is moved to `revoke_pending` by the
  repair pass. The request that owned it cannot still be running.

### The store write: `createOnce` replaces `put` for issuance

`createOnce(record)` is Azure Table's insert (`TableClient.createEntity`),
which the service refuses with 409 when the row exists. A 409 is "no write":
the key is treated as unpublished and goes to `revoke_pending`.

This ordering is what defeats the late write. The two writes to one key's row
are serialized by the Table service, whichever lands first:

- **Revoke first:** it creates the revocation-only row, and the late
  `createOnce` gets 409. Nothing is published.
- **Create first:** the credential is live briefly, then the pending revoke
  merges `revoked_at` onto it. Deletion does not finish until that revoke is
  acknowledged.

`put` (Replace) is no longer used to issue. It stays only where a full
rewrite is intended, and there is none today. The file backend (local and
tests) needs the same two properties inside its existing single-process lock:
create only if absent, and a revoke of an absent key keeps a revocation-only
entry instead of doing nothing.

### How each writer uses it

**Playground token route.** The existing transaction (user lock, deletion
marker check, allowance, `api_keys` and `pending` grant insert) also inserts
`key_projections` as `prepared`, with owner and project. After it commits:
`createOnce`. Then a second transaction re-reads the deletion marker under the
user lock; with no marker it sets the grant `active` and the projection
`active` **only where the projection is still `prepared`** (a deletion may
already have moved it to `revoke_pending`, which must win) and returns the
token. Any other outcome sets the projection
`revoke_pending`, keeps the grant `pending` (so the allowance stays charged
until expiry, as today), and returns 500 without a token. No retry mints a new
grant or extends expiry.

**API key issuance** (when #190 lifts). The same two transactions around
`createOnce`, instead of `put` inside one transaction, and the first one takes
the user lock and checks the deletion marker as the playground route does. Idempotency keys for API
issuance are **not** in this migration; they come with the API opening.

**Member revocation.** Transaction: set `revoke_pending` with `revoke_stamp`.
Then the store revoke. Then a transaction: `revoked`, and `api_keys.revoked_at`.
A failed store call leaves `revoke_pending` for the repair pass, and the
dashboard says the revocation is pending, not that it happened.

**Account deletion.** The marker transaction also moves every row with this
`owner_user_id`, or in a project being deleted, from `prepared` or `active` to
`revoke_pending`. Deletion then revokes each in the store and marks it
`revoked`. **Finalization additionally requires no row for this owner in
`prepared` or `revoke_pending`**, then clears `owner_user_id` and `project_id`
on the owner's rows in the same transaction that deletes the user. The
`revoked` rows stay as bare key ids.

**Repair pass.** In the existing daily retention cron, bounded like the
sweep: up to 50 due rows by `next_attempt_at`, then `key_id`. Abandoned
`prepared` rows move to `revoke_pending`; `revoke_pending` rows are revoked,
with exponential backoff and `attempts` recorded. Revoke-only: it never
creates, puts or reactivates. Its log line carries counts only.

### What the #218 checks change to

`checkDatabaseKeys` (control `b016526`) reads `api_keys` and grants. Once this
lands it reads `key_projections` instead: `active` rows must have a credential,
`revoked` rows must be revoked in the store, `prepared` rows are in flight and
counted, never claimed.

## The migration

Next free number: the journal has 16 entries (`0000` to `0015`, last
`0015_true_scream`), so this is `0016`. The file is
`0016_key_projections.sql` beside this proposal. It is additive: one table,
two partial indexes, and a backfill:

- every `api_keys` row gets a projection row: `playground` when a grant has
  the same key id, else `api`; `active` when `revoked_at` is null, else
  `revoked` with `revoke_stamp` from `revoked_at` in the worker's format
  (`YYYY-MM-DDTHH:MM:SS.ffffff+00:00`);
- a `pending` grant is backfilled `active`: it may be published, so deletion
  must revoke it.

Playground keys whose `api_keys` rows were already deleted by an earlier
account deletion cannot be backfilled; they are the #218 inventory's
`project_orphan` entries, all expired in the one live scan (2026-09-25).

**Offline replay (2026-09-26):** on a PGlite database with all 16 migrations,
seeded with an active API key, a revoked API key and a pending playground
grant, the file applied cleanly. The rows came out as
`api/active`, `api/revoked` with stamp `2026-09-02T03:04:05.678000+00:00`, and
`playground/active`; a `revoked` row without a stamp and an unknown state were
refused; deleting every project and user left all three rows.

**Order, per LESSONS:** the owner authorizes; the migration is applied to
production first; `/api/health` is confirmed to answer 200 with the database
`ahead` of the deployed journal; only then is the code that adds the journal
entry and uses the table pushed. Nothing in this proposal changes a running path until
that code is pushed.

## What this does not settle

- **Old writers.** Any `put` still running from the old code, and the worker's
  operator `create` command (a Replace upsert), bypass the fence. When it is
  safe to rely on the fence is the quiescence protocol, the second half of
  this issue.
- **Live proof.** Azure Table's 409 on an existing row is the service's
  documented insert behaviour; it has not been exercised against the
  production table, which needs its own store-write authorization.
- **Worker reads of a revocation-only row.** The worker's decoder raises on a
  row without `key_id`, `salt` and `digest`. That refuses the token (no
  admission), but as an error rather than a clean `None`; a dicon_serve change
  to return `None` is proposed in the quiescence protocol.
- Retention: the `revoked` rows are kept indefinitely. With the owner link
  cleared they are random 16-character ids with a state, and deleting one
  would let a delayed old write succeed again.

## Question for the owner

Authorize migration `0016_key_projections` (this file) on production Neon,
applied before the code that uses it is pushed. Recommended: yes. It is
additive, backfills from existing rows, and changes nothing until the code
lands.
