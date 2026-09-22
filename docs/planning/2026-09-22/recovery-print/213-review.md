# Independent security/data-integrity review

A separate read-only Luna high agent followed the control reviewer and security
checklists, traced worker cache/admission/writebacks/drain and the actual control
handlers, and reviewed the discovery document and new harnesses. No edits.
It independently reran eleven SDK tests (3.56s) and sixteen previous handler
fault cases (27.08s), both exit zero. Main ran three actual-handler PostgreSQL
cases (13.82s); the reviewer source-reviewed those rather than running a server.

Discovery acceptance is met with a negative feasibility result: there is no
safe finite automated accounting/writer quiescence proof in the present
interfaces. Credential denial does not imply final accounting or erasure.
SDK transport tests do not prove service writes, and prototypes do not prove
an implemented recovery adapter. Keep #217/#218 blocked.

Required gates: bounded validated inventory/recovery adapter, durable replacement
cleanup intent, allowlisted diagnostics excluding raw SDK entities, and a reviewed
worker-wide or operator-assisted quiescence protocol. Conditional compaction
requires final durable settlement and exact ETag; 412/unknown remains pending,
never wildcard replacement. Retain inert key-id fence against late creates.

Reviewer corrections applied: old incomplete review disposition is explicitly
historical, and raw SDK diagnostic leakage is an independent blocking gate.
No production recovery implementation, migration or activation is approved.
