# Modal startup follow-up — 2026-10-20 (#338)

The research GPU attention override substantially reduced startup and improved
streaming on the tested clip. A verified fresh WebSocket connection still took
37.25 s; the warm repeat took 1.27 s. Use explicit preparation and a short warm
window for a low-traffic product. These results do not support promising an
instant first session after scaling to zero.

| Measurement | Original L4 | Optimized research L4 |
|---|---:|---:|
| Fresh private SDK readiness | 191.17, 269.77 s | 98.55, 37.09 s |
| Internal initialization | 172.45, 168.23 s | 52.56, 32.65 s |
| Warm-up, including lazy compilation in original | 128.22 s on first run | 7.22, 4.68 s |
| Warm SDK readiness | 0.50–0.52 s | 0.49–0.50 s |
| One-stream compute seconds / audio second | 0.312 | 0.200 |
| Engine partial-event lag median / p99 | 0.496 / 0.791 s | 0.421 / 0.639 s |

Fresh means a unique worker after confirmed removal, not a new volume or empty
underlying storage caches. Different machines, few observations and no matched
same-host control: the direction is promising, not a population speedup claim.

The first optimized private call includes about 24.47 s between its server
response timestamp and client receipt. Its log also records a local SDK HTTP/2
transport error. The second call's gap was 0.18 s. Server clocks are not an
exact transport trace, but separating them prevents attributing all client
waiting to model loading. The direct WebSocket probe avoids this SDK result
transport. The remaining model/engine load was 24.97–41.39 s across the two
private fresh starts; compilation is no longer the dominant application phase.

## Real WebSocket transport

Python client on the Singapore cluster, TLS to the default US-east endpoint,
320 ms float32 PCM frames, one entire 120-second public/synthetic clip per
session. This is a research transport around the real streaming engine, not
the production protocol, browser UI, account integration or microphone path.

| Connection condition | Ready | First partial after starting paced audio | Partial lag median / p99 |
|---|---:|---:|---:|
| Partly prewarmed by an earlier probe | 27.66 s | 3.32 s | 0.859 / 1.019 s |
| Immediate warm repeat, same worker | 1.27 s | 3.33 s | 0.905 / 1.900 s |
| Verified fresh worker | **37.25 s** | 3.29 s | 0.818 / 0.978 s |

All three WebSocket sessions and the separate paced engine session completed
with 376 words and the same word-sequence SHA256 as the original L4 clip.
The engine queue was flat: first/last 30-second medians 0.085/0.089 s.
The WebSocket runs took 121.10–121.15 s for 120 s of paced audio. Missing-auth
handshakes were rejected with HTTP 403 after both client runs. No load beyond
one simultaneous stream was measured on this optimized variant.

Partial lag uses the engine's `audio_end_s`; it is not delay from a reference
word ending. First partial includes this clip's initial speech timing,
buffering, speaker admission and transport. It does not mean every word takes
3.3 seconds. Word-sequence equality on one clip does not establish diarization
or general GPU quality parity. No production serving defaults changed.

## Snapshot attempt and failures

The optimized GPU snapshot call did not return readiness between 09:04:21 UTC
and cancellation around 09:11:10 UTC. No initialization log was available.
A diagnostic stats query showed two queued calls and one runner; a second
60-second diagnostic client was also cancelled. Cause remains unknown. This
is a censored startup attempt, not a measured restore duration. The first
pass's successful 30–67 s GPU snapshot restores remain separate observations.
Do not make launch depend on the alpha snapshot feature from this evidence.

The first endpoint deployment failed because local and remote code defined
different Modal dependency graphs around its Secret. After correcting that,
three full network streams passed. Interrupted attempts remain in raw JSON and
are excluded by summarize.py. The first successful connection was partly
prewarmed by earlier probing; only the later verified removal is a clean
fresh-connection sample. See REVIEW.md for the distinct review pass.

## Recommendation and costs

1. Keep the optimized GPU path a candidate pending held-out meeting quality
   and longer capacity checks. Preserve the production CPU int8 path meanwhile.
2. Start preparation on the existing explicit Prepare action, show readiness,
   then enable recording. Keep the worker warm for about five minutes between
   nearby sessions and allow scaling to zero after idle. Preparation hides only
   the time overlapping user activity; a fully cold visitor can still wait.
3. Test pre-extracted NeMo checkpoints next, and benchmark placement/routing
   nearer actual users. These are unmeasured optimization candidates. Keep
   weights preloaded on a Volume; that part is already implemented here.
4. If immediate readiness after long idle becomes mandatory, budget a warm
   container during the necessary hours. That exchanges idle cost for latency.

Using the first report's published L4 + 2 CPU + 16 GiB resource-rate arithmetic
($1.021392/hour), a five-minute warm tail is about **$0.085 per isolated burst**.
One hundred isolated ten-minute sessions plus five-minute tails are about
$25.53 before startup, storage, premiums and other services. Using the observed
37.09–98.55 s private startup range adds approximately $1.05–$2.80, for roughly
$26.59–$28.33. This assumes no overlap or sharing, no regional multiplier, and
that resource-rate model, not a provider invoice. Actual CPU/memory billing can
differ. Broad/narrow explicit regional placement currently has 1.15x/1.75x
multipliers; nearer routing and container placement are separate controls.

At 09:13 UTC, posted hourly provider rows totalled **$0.39035808 for the first
experiment pass**. No follow-up rows had appeared; this is not its final bill.
The self-imposed $5 target is a bounded experiment target, not a provider cap.
See billing-final.json for the latest query and RESEARCH.md for primary sources.

## Evidence and state

- source.json and source-override.diff: pinned clean source and isolated change.
- results-*.json, runtime/deploy logs and summary.json: raw and derived results.
- REVIEW.md: benchmark and security limitations; RESEARCH.md: online sources.
- REPRODUCE.md and Python scripts: repeatable harness and cleanup.
- cleanup.json: stopped apps, no containers, deleted volume and removed token.
- workspace-doctor.txt: core CI green; five site CIs failing, as at session start.

All three follow-up apps are stopped; the temporary model volume and auth file
are removed. The earlier seven experiment app records also remain stopped.
Harness Python compiles; workspace tests pass (49). These research files and the
core authorization/outcome records remain local and uncommitted. No migration,
production deployment or launch occurred. Issue #338 holds the shared summary.
