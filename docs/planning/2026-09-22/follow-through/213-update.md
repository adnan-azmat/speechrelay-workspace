Recovery discovery follow-through, 2026-09-22.

16 actual-handler fault cases pass (24.20s), including protocol-level COMMIT rollback/rejection and COMMIT-then-lost-acknowledgement, revoke SQL failure, response discard, and generated-secret absence in fixture records/logs. Complete inert tombstone passes unmodified worker parser/verification/consumption rewrite; existing partial tombstone fails parsing. Six protocol-model interleavings and a disposable local two-connection PostgreSQL lock check pass. These are offline/local proofs, not Azure or live-account integration.

The reviewed document specifies insert-only creation and create-inert-then-Merge-on-conflict revocation. No production handler/schema/access change. Independent review agrees with the COMMIT evidence and complete record shape, but acceptance remains partial: actual adapter retry/error mapping; actual handler concurrent scheduling; bounded inventory fault cases; and admitted-session quiescence/conditional metadata compaction remain unproved. Cleanup obligations must survive removal of owner-linked operation rows; do not claim erasure complete while projected personal metadata remains.

#213 remains in review, #217/#218 remain blocked on these engineering requirements. No owner decision is required to continue discovery. No storage/API activation, production migration or destructive account check occurred. Workspace evidence: docs/planning/2026-09-22/follow-through/. Control design: docs/designs/key-projection-recovery.md. Final commit will be added after checks.

Committed as control a873d51. Clean-SHA format/lint/typecheck/test/build receipt passed all five required checks; this documentation-only push does not change handlers or repair the reproduced defect.
