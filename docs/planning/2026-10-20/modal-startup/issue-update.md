## Startup follow-up: measured, cleaned up; production unchanged

Owner authorization: “ok try and also see online how we can reduce load times”,
recorded in core docs/DECISIONS.md. The follow-up includes an authenticated
temporary WebSocket endpoint, superseding the original no-endpoint bound only
for this bounded research probe. All three follow-up apps are now stopped, no
containers remain, temporary volume and auth file removed (cleanup.json).

One isolated source override enables the existing guarded fp32 dense N3
attention equations on CUDA. Weights, pins, cadence and production defaults
remain unchanged. Measured warm-up: 128 s original versus 4.7–7.2 s optimized;
internal initialization 172/168 s versus 53/33 s; fresh SDK calls 191/270 s
versus 99/37 s. First optimized SDK response also suffered a recorded HTTP/2
transport error and about 24 s delay after the server timestamp.

A real TLS WebSocket client from Singapore to US east measured verified fresh
readiness 37.25 s and warm readiness 1.27 s. Three entire 120-second network
sessions plus a separate 120-second engine session completed with the original
GPU clip's 376-word sequence hash. WebSocket partial-event lag medians
0.82–0.90 s, p99 0.98–1.90 s. Engine work/audio 0.200 versus original 0.312;
engine lag median/p99 0.421/0.639 s, with flat first/last queue medians.
First network partial appeared 3.29–3.33 s after starting this paced clip.
Missing-auth handshakes refused with HTTP 403 in the research protocol.
This is not a browser or production API test, held-out quality/diarization
parity, or optimized concurrency acceptance. Different workers and few samples
support a promising direction, not guaranteed percent speedups or latency SLOs.

The new GPU snapshot attempt produced no readiness between 09:04:21 UTC and
cancellation around 09:11:10 UTC; cause unknown, no restore time established.
Original successful snapshot evidence remains separate. Failed/cancelled
attempts and the initially mismatched Secret dependency graph remain recorded.
A partly prewarmed WebSocket attempt is labelled as such; only the later
verified worker removal counts as a fresh connection.

Read Modal's primary cold-start, snapshot, model-volume and region/routing
docs and pinned NeMo restore connector. Recommend explicit Prepare, a roughly
five-minute warm tail and scaling to zero; validate held-out meeting quality
and longer capacity before GPU adoption. Pre-extracted checkpoints and nearer
input routing are unmeasured next candidates. GPU snapshots are alpha and are
not a launch dependency. Five-minute idle-tail resource estimate is ~$0.085
per isolated burst at the first report's rate assumptions; not an invoice.
Posted hourly first-pass charges now total $0.39035808; follow-up rows have
not appeared as of the final query.

Evidence: workspace docs/planning/2026-10-20/modal-startup/README.md,
summary.json, source-override.diff, raw results/logs, REVIEW.md, RESEARCH.md,
cleanup.json and billing-final.json. Fresh harness compilation, diff hygiene
and workspace tests: 49 passed. Doctor still reports pre-existing failures in
all five site CIs, while core CI is green. Reports and core decision updates
remain local/uncommitted; no production deployment or migration occurred.

Next safe action: review the measured candidate, then run held-out GPU quality
and longer streaming capacity checks. No production launch is authorized.
