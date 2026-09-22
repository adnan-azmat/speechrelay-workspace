# Recovery discovery acceptance and ownership

Outcome: resolve the remaining recovery interface questions with executable
local evidence, or record a concrete engineering blocker without claiming a
repair is implemented. Claim: central #213, control a011dd7.

Owned: control docs/designs/key-projection-recovery.md; workspace evidence in
this directory. No production handler, schema, verifier or entitlement edits.
Invariants: plaintext once, commit-before-playground-put, monotonic revocation
and accounting, deletion wins, no cloud/account mutation or access activation.

Evidence: actual TableKeyStore plus installed SDK using an offline HTTP
transport; existing handler fault suite plus independent local PostgreSQL
connections and deterministic publication/deletion barriers; inventory failures
and diagnostics assertions; worker source analysis for quiescence and durable
cleanup. Independent security/data-integrity review required. Prototype
interfaces remain discovery-only and cannot be called application adapters.

Checks: targeted standalone Vitest, existing store/ledger/deletion tests,
control doctor and text hygiene; clean-SHA receipt if HEAD moves per workspace
session rule. Record limitations and exact results, then update #217/#218.
