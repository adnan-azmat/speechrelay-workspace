## Outcome

A bounded application-only design unblocks reliable discovery and expiration of content beyond the first listing page.

## Evidence and reconciliation

Audit date: 2026-09-22. Repository baseline: `3b1ba2e`.

`content-blob.ts:listSessionDirectories` accepts only prefix/limit; `session-sync.ts` restarts from first500 directories and inserts at most25. `retention-sweep.ts` stores failed owner then resumes using ownerKey>cursor, and recordExpiredUnsynced lists without limit/deadline inside owner. Follow-up to #109 and #47/#99; #109 closure did not prove more-than500 continuation.

## Scope and owned paths

Owner: `speechrelay-control`. Discovery only: existing content-blob/session-sync/retention-sweep/schema/tests read-only, reviewed design in control docs and precise central implementation follow-ups. No application change, migration run or Blob access.

No model, inference, GPU, serving architecture, Azure arrangement, deployment, storage/access activation, or legal publication work. Do not claim another session's paths or broaden its active issue.

## Implementation specification

- Produce a minimal offline reproduction for >500 directories with the first page already materialized, >25 unknown sessions, failed middle owner, deadline reached inside owner, and content arriving after a complete scan.
- Inspect installed Azure SDK paging types; specify bounded page input/output, continuation token lifecycle and abort/deadline propagation. Do not guess SDK behaviour.
- Specify additive persisted per-owner/tier progress, SQL transaction/checkpoint order, concurrent callers, reset/wrap and invalid continuation recovery. Never advance beyond unprocessed content when the25 insertion bound is reached.
- Specify inclusive retry of failed owners, fair scheduling, tombstone/no-resurrection treatment and cleanup of obsolete cursor rows.
- Specify UI/API distinction between complete scan and bounded partial progress; current SyncResult only complete/unconfigured/failed is insufficient to claim completion after a cap.
- Deliver two independently verifiable implementation issues: history synchronization and retention sweeping using the same interface. Include exact schema, migrations, old/new app compatibility, rollback and tests. Mark them blocked until this design is reviewed.
- Preserve #107 storage hold and #109 classification as growth follow-up, not a newly invented release gate.

### Discovery boundaries clarified

Inspect the exact @azure/storage-blob version pinned in package.json/lockfile and its installed declaration files. Quote the supported byPage/continuation API and cancellation semantics in the deliverable; an opaque Azure continuation token is not a session ID or the UI’s SQL history cursor. Discovery must choose the checkpoint key, checkpoint retention and additive migration compatibility, not delegate those choices to the later implementer.

Require an explicit decision for every listed directory at the25-insert boundary (already known, newly inserted, malformed, oversized, transiently failed) and a proof it cannot be skipped or starve later content. Specify fairness/wrap for new directories and concurrent checkpoint ownership. Deliver the exact proposed SyncResult partial/complete discriminant and old/new consumer ordering in the follow-up specifications. These are discovery outputs, not a secretly ready implementation schema.

## Acceptance criteria

- Reproductions demonstrate each current failure without production access; no fake result is reported as Azure proof.
- Design specifies every checkpoint/crash boundary and how later pages are eventually reached.
- Two follow-up specs are implementable without inventing schema or resume semantics; exact unresolved questions are blocked rather than guessed.

## Design and visual evidence

No visual change required; do not modify application UI.

## Verification

This is a documentation/discovery task. Run `pnpm doctor` and `pnpm text-hygiene` in control, plus the targeted offline checks below when they supply evidence; do not run production builds or write check receipts merely for this design document.

Discovery may run existing targeted tests: pnpm test -- tests/session-sync.test.ts tests/retention-sweep.test.ts tests/content-deletion.test.ts. Do not run a production scan. This task does not require a site build for Markdown-only output; run doctor/text hygiene and any changed planning validation.

Local/fake-store/browser-fixture proof does not discharge real OAuth, live credentials, worker integration, or storage gates. No new production account, form submission, or destructive live check without its existing authorization.

## Dependencies and execution guidance

No owner input for offline design; serialize with #99 descendants. Live storage verification/activation remains held under #107. Implementation is not authorized by completing this discovery.

Medium/high discovery; strong backend designer and independent security/data-integrity reviewer.

Priority `P2` uses the existing queue meanings (P0 ship-blocker, P1 needed for launch, P2 needed to scale, P3 later). This issue does not silently amend #93's owner-approved release bar.

## Completion evidence

Attach final SHA, exact owned-path diff, actual command results, acceptance-by-acceptance reviewer findings, behavioural regression evidence, screenshots where required, and deployed versus local status. State unknowns explicitly. Recheck current issue comments and `git log -- <owned paths>` before editing and before completion. Keep live task status in this central issue; preserve linked issues' historical evidence and gates.
