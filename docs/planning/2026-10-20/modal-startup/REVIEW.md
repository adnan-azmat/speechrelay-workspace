# Separate review pass

Read the core benchmark-reviewer and security-reviewer definitions directly.
No independent reviewer was used.

Supported: per-run startup and event-delay observations; one 120-second paced
engine stream with a flat queue (first/last 30-second medians 0.085/0.089 s).
Same recognized word sequence as the original L4 on this one synthetic/public
clip. Directional: the attention override removes the observed compilation
penalty and improves streaming speed. Different workers and small sample count
prevent a general percentage speedup, tail-latency SLO or cost-efficiency claim.
Not supported: meeting quality parity, diarization parity, production session
admission, sustained concurrency, browser UX, or capacity extrapolation.

The WebSocket client uses real TLS and network framing, from Singapore to the
US endpoint, with paced PCM input. It is a Python transport probe, not a browser
or production-account journey. Event delay is measured against engine
`audio_end_s`, not reference word endings. First text includes the beginning of
the clip and model buffering. It is distinct from connection readiness.

The endpoint is temporary and authenticated with a random 256-bit token from a
0600 local file, injected through an ephemeral Modal Secret. The token is never
printed, sent as a URL parameter, copied into source or persisted in results.
It is compared with hmac.compare_digest before any session is opened. All HTTP
paths return 404; missing WebSocket auth is rejected before accept (HTTP 403 in
this research protocol). This intentionally does not implement the production
API's 401 denial contract. One container and bounded input frames/audio length;
no customer recordings or production credentials. No serving auth/defaults,
Azure fleet, DNS, account service, or production source changed.

A first endpoint deployment failed because the remote module omitted a Secret
object present locally, changing Modal's dependency graph. Fixed by defining
the same Secret object on both sides, with its actual value injected remotely.
Failed/cancelled trials remain in evidence and are excluded from performance
summaries. A timed-out probe had initialized the first successful WebSocket
worker; label that attempt partly prewarmed and use a later, verified worker
removal for a real fresh connection measurement.

The snapshot attempt returned no readiness during the observation window.
A diagnostic query reported two queued calls (including a later diagnostic
probe) and one runner, without initialization logs. Its cause is unknown.
Cancellation is not a measured restore time or evidence that snapshots cannot
work. The earlier pass's successful snapshot results remain valid observations.
