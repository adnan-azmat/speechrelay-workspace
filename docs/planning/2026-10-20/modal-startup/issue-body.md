# Modal hosting experiment, 2026-10-20

Owner request: run experiments on the installed Modal account and report numbers
for a smooth, inexpensive streaming launch. Authorization is recorded in core
`docs/DECISIONS.md`, 2026-10-20.

Acceptance: measure real model startup and warm readiness, stream at least one
120-second benchmark through the current engine, distinguish host-side inference
from browser/WebSocket latency, compare snapshot restoration when supported,
report compute price arithmetic separately from provider billing, and confirm
all experiment apps stopped. Report failures and sample counts, not guarantees.

Owned paths: this directory and the dated core decision entry. Preserve all
pre-existing modified and untracked files. Model source comes from a clean
`git archive` of the revision in `source.json`. Production remains unchanged.

Bounds: private Modal calls, no public HTTP endpoint, no production secrets or
recordings; existing HEAT4 int8 CPU artifact and N3 fp32. GPU uses the existing
fp32 research artifact and records its research-only differences. At most one
container per arm, sequential measurement, short idle shutdown and bounded
function timeouts. First-pass compute target is $5. Delete temporary uploaded
model volume after all apps stop. No Azure fleet window.

Checks: compile harness without importing ML locally; inspect source allowlist;
read raw returned timing data and completion counts; check Modal app/container
state after stopping. All model execution and image builds happen on Modal,
explicitly requested by the owner; none runs on the shared login node.


## Authorized follow-up (2026-10-20)

The owner authorized startup optimization and an authenticated temporary
WebSocket transport test after reviewing the first results. This supersedes
the first pass’s no-endpoint bound for the research test only. One GPU maximum
per isolated app, bounded follow-up target $5, same artifact/data and cleanup
rules; no production migration or launch. Follow-up evidence lives in workspace
`docs/planning/2026-10-20/modal-startup/`. See the latest outcome comment.
