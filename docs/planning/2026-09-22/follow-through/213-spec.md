# #213 recovery discovery checklist

Acceptance: reproduce remaining commit acknowledgement boundaries; specify atomic
creation, deletion fencing, terminal metadata and release ordering; distinguish
current defects from proposed recovery and unexecuted integration evidence.
Owned paths: control docs/designs/key-projection-recovery.md; workspace evidence
in this directory; central issues #213, #217 and #218. No production handlers,
worker, schema or activation changes.
Invariants: plaintext once, no secrets in diagnostics, SQL ownership precedes
publication, revocation outranks issuance, no synchronous worker admission,
existing allowance arithmetic and content-before-grant deletion remain intact.
Checks: actual-handler offline fault harness; installed adapter and worker source
inspection; separate security review; control doctor and text hygiene. Required
receipt checks follow workspace instructions after any committed HEAD change.
Owner action: none for discovery. Migration, activation and legal policy remain
separate gates. Independent PostgreSQL connection scheduling cannot be claimed
from PGlite; preserve that implementation verification requirement explicitly.
