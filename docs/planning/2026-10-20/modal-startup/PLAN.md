# Modal startup follow-up (#338)

Acceptance: measure isolated no-JIT GPU readiness and paced streaming; compare
transcript hashes with the original GPU run, without claiming general quality
parity. Measure actual WebSocket connection if feasible. Distinguish model
loading, compilation, snapshot restore and client transport. Record online
primary sources, preserve raw evidence and stop/delete temporary resources.

Owned paths: this directory, core docs/DECISIONS.md, handoff and issue #338.
Production source, pins, artifacts, cadence and service remain unchanged.
Use clean source 04883c84369f093d46f8a6a3fd66bbf9167d9d77 plus the exact
isolated GPU attention override in source-override.diff. This is a research
variant, not production quality acceptance. CPU dense-path validation does not
establish GPU parity. Same 120-second public/synthetic audio as the first pass.
GPU artifact is FP32; no changes to quantization or blank bias.

Hypothesis: N3 CUDA FlexAttention JIT explains much of the measured 128-second
warm-up. Enable the existing dense attention only for this research GPU copy,
retaining all other inference guards. Reuse original model-volume layout.
Keep workers warm for 300 seconds between probes; force and verify worker
removal for cold repeats. GPU snapshots remain experimental alpha.
