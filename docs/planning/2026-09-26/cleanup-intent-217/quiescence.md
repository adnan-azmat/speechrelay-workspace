# #217: quiescence protocol (proposal)

Session 15, 2026-09-26. A companion to `proposal.md` in this folder: how an
operator proves that no writer can still publish a key for a deleted account,
and what evidence completes a deletion. It is reviewed against #213's
findings (`docs/planning/2026-09-22/recovery-print/213-review.md`), which
concluded that the present interfaces allow no automated proof and asked for
"a reviewed worker-wide or operator-assisted quiescence protocol". This is the
operator-assisted form. Nothing here is implemented.

## Who can write a credential row

Measured 2026-09-26 by reading every call that writes the key Table
(control `b016526`, dicon_serve `05296eb`) and the Vercel project settings.

| writer | write | can it publish or un-revoke a key? |
|---|---|---|
| control, playground token route | `put`: Replace upsert | **yes**, today; `createOnce` after the proposal |
| control, API key route | `put` inside the insert transaction | **yes**, but refused server-side since #190 |
| control, member revoke and account deletion | Merge of `revoked_at` only | no: it can only revoke |
| worker, admission path: `last_used_at`, consumption | `update_entity` Merge; needs the row; 404 ignored; consumption is ETag-conditional | no: cannot create a row or clear `revoked_at` |
| worker, `revoke` | `update_entity` Merge, only when the row exists and is unrevoked | no |
| worker, operator key command (`cli.py` → `issue` → `_put`) | Replace upsert | **yes**, from whoever runs it with the production Table credentials |
| dicon_serve `scripts/verify_table_keystore.py` | writes only to a table it creates; refuses the name `apikeys` | not against an existing table; whether the production table is named `apikeys` was not checked (environment values are not read) |
| every other control deployment, including old production and preview deployments | the code it was built with, which is `put` | **yes**, for as long as it can be reached |

Two facts from the last row, measured today:

- `DATABASE_URL` and the `KEYSTORE_*` variables are set for **Production,
  Preview and Development** on `speechrelay-app`, so a preview deployment
  writes to the production database and key table.
- Old production and preview deployment URLs answer
  `302` to `vercel.com/sso-api` (Vercel Authentication), so only a signed-in
  member of the Vercel team can reach them. They are not public writers, but
  they are old writers an operator can reach, and `vercel rollback` would make
  one public again.

## The protocol

### Once, at cutover (after the `key_projections` code is deployed)

The fence only holds against writers that use `createOnce`. The cutover
proves every `put` writer is gone, and records it.

1. **Deploy** the fence code to production as deployment **D**. Record D's id
   and its Ready time `T_D`.
2. **Drain.** Wait until `T_D` plus the token route's maximum run time plus a
   margin (proposed: 15 minutes in total). Any request an older deployment was
   serving at the switch has then ended. Record the time.
3. **Close the old deployments.** Either (a) scope `DATABASE_URL` and
   `KEYSTORE_*` to Production only and delete the preview deployments that
   carry them, or (b) keep Vercel Authentication on every non-production URL
   and record the probe above as evidence. (a) is the stronger proof and needs
   the owner's authorization, because it changes the project's configuration.
   Either way: **never roll production back to a deployment older than D.**
   A rollback target is chosen from D or later, and this rule goes into
   control's `AGENTS.md` and the go-live runbook.
4. **Close the worker's Table writer** (dicon_serve, below): the operator key
   command inserts instead of replacing.
5. **Check.** Run #218's `checkDatabaseKeys` (reading `key_projections` by
   then) and the inventory, once, under a scan grant. Evidence: coverage
   `complete`, no `revoked` projection that the store still accepts, and no
   unexpired, unrevoked credential labelled `project_orphan` or `unmanaged`.
   A finding is revoked through the repair pass, never adopted.
6. **Record** D, the drain time, the step 3 option and its evidence, the
   dicon_serve commit, and the step 5 counts in `dicon_serve/docs/DECISIONS.md`
   and on #217. From then on the fence is the rule, and every later deployment
   inherits it.

Before the cutover is recorded, a deletion completes as it does today, and the
known race stays open. That is the state now.

### Per deletion, after the cutover

A deletion is complete, and the user row may go, only when all of these hold.
Items 1 to 3 are checked by the finalizer; item 4 is the cutover record.

1. The deletion marker is committed (`account_deletions`).
2. **Every `key_projections` row for the owner is `revoked`**: none is
   `prepared` or `revoke_pending`. Each `revoked` means the store acknowledged
   the Merge of `revoke_stamp`.
3. Content deletion intents for the owner's prefixes are complete (unchanged).
4. The cutover record exists.

Why that is enough: every issuer writes its `prepared` row in the same
transaction that checks the marker under the user lock. An issuance either
committed before the marker, so its row is in item 2, or saw the marker and
refused. A key id with a revocation row cannot be created again (409). No new
key id can be issued for the owner, because issuance needs the user row. The
old `put` writers are gone by item 4.

What it does **not** promise, as today: the worker caches a key record for
5 seconds, so a revoked key is refused for new sessions within about 5 s, and
a session admitted before that continues. Content from such a session is
covered by the existing late-upload grace before the content intent completes.

## Worker-side changes (dicon_serve)

1. **Issuing on the Table backend inserts** (`create_entity`), failing on an
   existing row, instead of `upsert_entity(..., mode="replace")`, so the
   operator key command (`cli.py`) cannot overwrite a revocation row. The file
   backend keeps its behaviour.
2. **A revocation-only row reads as revoked.** `_decode` raises `KeyError` on a
   row without `key_id`, `salt` and `digest`. `verify` then refuses the token,
   so admission is safe, but it does so as an error, and the consumption path
   would raise the same way. Returning "no usable key" for such a row makes
   the fence's normal state a clean refusal. The vendored copy in
   `speechrelay-control` is re-vendored in the same change, as usual.
None of these changes the worker's admission contract, and none adds a call
from the worker to the control plane.

## Against #213's findings

| #213 finding | here |
|---|---|
| No safe automated proof in the present interfaces | operator-assisted cutover with recorded evidence; per-deletion checks are automatic after it |
| Bounded, validated inventory adapter | #218 `scanKeyInventory` and `checkDatabaseKeys`, used in step 5 |
| Durable replacement-cleanup intent | `key_projections` (`proposal.md`) |
| Allowlisted diagnostics | done (control `6a19a1f`, `40615e6`) |
| Retain an inert key-id fence against late creates | `revoked` rows are kept; `createOnce` conflicts on a revocation row |
| Conditional compaction needs final settlement and an exact ETag; never wildcard replacement | no compaction is proposed: nothing deletes a store row |
| Credential denial is not final accounting or erasure | the per-deletion list keeps content intents separate, and states the 5 s cache and admitted-session limits |

## For the owner

The cutover (step 3a) changes the Vercel project's variable scopes and
removes preview deployments. Recommended: authorize it when the fence code is
ready, together with or after migration `0016`. Option (b) needs no change
but leaves old code reachable by anyone signed in to the Vercel team.
