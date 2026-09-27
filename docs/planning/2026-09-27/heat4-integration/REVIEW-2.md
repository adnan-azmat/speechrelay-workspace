# HEAT4 follow-up review — 2026-09-27

**Verdict: changes requested before the normal fleet rollout.** The owner-authorized
HEAT4/int8/eight-speaker default is implemented, and I found no scope-widening or
contract/vendor mismatch in the changes. The deployment configuration is incompatible,
unknown words are still lost in the playground, and the temporary forwarder introduces
a shared failed-auth denial-of-service path. This is not a recommendation to change the
owner's precision decision or to interrupt the demo. I made no production edits or
fleet, GitHub, Vercel or cloud calls.

Reviewed exact commits in the main checkouts: core `24fe04c` and `929bb2c`, control
`05c3f1e`, play `37bc687`. Compared core against the lane's archived final source:
HEAT inference/routing/attribution code is unchanged; the substantive new executable
core changes are server defaults. Checked final source, not just commit messages.

Paths below are relative to `/home3/adnan/repos/SpeechRelay/`, except `demo/`, which
means `/tmp/claude-1079/-home3-adnan-repos-SpeechRelay/b05c6d8a-c79a-4136-86f4-ecaa094ad9b5/scratchpad/demo/`.
Review logs, scratch checkouts and probes are in `review-2/` beside this report.

## Findings, most severe first

### 1. P1 — An image-only rollout breaks startup; supplying the path alone is insufficient

**Locations:** `dicon_serve/dicon_serve/service/server.py:36`, `:39`, `:65`, `:83`;
`dicon_serve/deploy/azure/cloud-init.yaml:243`–`:273`;
`dicon_serve/deploy/azure/main.bicep:129`, `:142`, `:156`.

The default now requires `DICON_HEAT4_ARTIFACT`, whereas cloud-init supplies only the
old prequantized ASR path. My isolated probe confirms `RuntimeError: DICON_HEAT4_ARTIFACT
is required` before `create_app` is called. `main()` constructs the app before Uvicorn:
this is fail-loud and fail-closed, not silent fallback. That behavior is appropriate;
it does **not** make the current template compatible with the new image.

The template also retains two eight-core workers, speaker cap two, 6 GiB/container and
768 MiB tmpfs. Raw HEAT4 restoration already exhausted that tmpfs in the demo. Adding
just the artifact variable still leaves these mismatches and the old model bundle.

“One session” is currently a **per-process default**, not a VM invariant. My probe with
`DICON_WORKERS_PER_VM=2`, threads eight and a shared slot directory still resolves
`max_sessions=1` per process and `host_max_sessions=None` for eight speakers; the
old measured-host table has no HEAT entry. Thus a partial layout migration can admit
two sessions on one VM. Explicit `DICON_MAX_SESSIONS` also overrides the new default.
The one-container demo avoids this, but the new server defaults alone do not enforce
what the decision calls one session per VM.

**Fix:** make #251 an atomic image/model/config/layout rollout: one 16-core container,
matching ingress/LB endpoints, adequate measured restore memory/tmpfs (or the validated
prequantized artifact once built), artifact/manifest mount and engine variables. Enforce
or explicitly validate the one-session host budget, including stale two-worker config.
Add a template/startup compatibility check; do not “fix” the missing artifact by silently
falling back. Keep an explicit legacy configuration available for a coordinated rollback.

### 2. P1 — Valid `unknown` transcript words disappear from the playground and its exports

**Locations:** `speechrelay-play/src/lib/transcript.ts:152`, `:175`, `:204`;
`speechrelay-play/src/app/playground.tsx:992`, `:1003`.

Both reducers discard labels outside `speaker_0`..`speaker_7`; the legend does too.
HEAT intentionally emits `unknown` for ambiguous attribution, not only for >4 active
voices. This is silent content loss, beyond the lack of a warning. My failing review
probe feeds a valid unknown final and gets an empty conversation. Copy/download use
that same filtered state. The two-session staging receipt actually contains one
unknown word; the single-session UI receipt happens not to exercise this branch.
Control's stored-transcript parser accepts arbitrary string speaker labels, so the
account download can disagree with the playground copy/download.

**Fix:** retain an explicit unattributed bucket in partials, finals, presentation and
exports; do not relabel it as an eighth identified speaker. Surface overflow separately.
Add a valid unknown-word regression plus a visible overflow-state test. This was a
known lane gap and is now on the default serving path.

### 3. P2 — Port 8001 forwarding collapses visitors into one failed-auth throttle bucket

**Locations:** `demo/forward.sh:12`, `:16`;
`dicon_serve/dicon_serve/service/app.py:835`, `:897`;
`dicon_serve/deploy/azure/cloud-init.yaml:255`–`:256`.

The raw TCP bridge opens its backend connection from 127.0.0.1. The inherited trusted
proxy list contains the ingress subnet, not loopback, so `_client_source` correctly
ignores `cf-connecting-ip` on that connection and returns 127.0.0.1 for every visitor
using port 8001. A different visitor can spend the shared failed-auth budget; valid
issued playground tokens are then rejected before key verification.

Reproduced offline using the production helpers: two different forwarded client IPs
resolve to the same source; after 120 invalid attempts at a fixed clock, a valid key
on that source is rejected without verification, while the same key on an independent
source succeeds. Static credentials bypass this throttle, so static-key backend probes
do not test the affected path. This is an availability flaw, **not** an authentication
bypass. Configured credentials still protect `/v1/admin/drain` even from loopback.

**Fix:** remove the bridge in the permanent one-worker topology and route ingress only
to port 8000. If a temporary proxy remains necessary, use a bounded, supervised proxy
with a deliberately trusted client-address path and regression tests. Do not blindly
trust loopback plus an attacker-supplied header. No live attempts were made.

### 4. P2 — Contradictory speaker claims remain in the start flow and linked sites

**Locations:** `speechrelay-play/src/app/page.tsx:19`–`:21`;
`speechrelay-play/tests/content-policy.test.tsx:73`;
`speechrelay-www/src/lib/content.ts:81`, `src/lib/pricing.ts:33`, `src/lib/descriptions.ts:9`;
`speechrelay-docs/src/lib/content/home.ts:15`, `pricing.ts:8`, `:16`, `:25`.

Confirmed: the preflight/consent paragraph still says two speakers while the same page's
limit notice says eight. Marketing/docs also retain two and the forthcoming four-speaker
paid upgrade. The changed policy test merely searches for “speakers per session”; it
therefore passes the contradictory old paragraph. Its `indexOf(...) < startIndex`
assertion also passes a missing string (`-1`).

**Fix:** obtain the required owner approval for the consent sentence, preserve the
recording/privacy obligations, then derive its capacity phrase from the configured
limit. Assert both presence and ordering, with a positive index. Update ordinary
marketing/docs copy and its guards together under the accepted eight-speaker decision.
I did not edit or publish legal copy.

### 5. P2 — The conversational view fragments overlapping speech into very short turns

**Locations:** `speechrelay-play/src/lib/transcript.ts:156`–`:168`;
`dicon_serve/dicon_serve/service/heat_engine.py:217`, `:245`;
`docs/planning/2026-09-27/heat4-demo/completed-{375,768,1440}.png`.

Confirmed visually and by replaying the saved live events through the current reducer:
201 partials, seven finals, 327 words, 130 rendered turns; 58 turns contain one word.
All known-speaker final words survive in the right per-speaker order. The problem is
presentation: every change of speaker in publication order starts a new turn, so batches
of committed words from overlapping speakers read as a scattered conversation. Publication
order is not necessarily conversational order. This is not evidence of word loss or a
reason to weaken HEAT's committed-word ordering guarantee.

**Fix:** decide and test a readable grouping policy for simultaneous speakers (for
example stable per-speaker lanes, or time-aware segments if the protocol supplies enough
information). Use this saved trace as a regression fixture. Avoid arbitrary text merging
that invents chronology, and preserve copy/export completeness.

### 6. P3 — Supported one-speaker configuration produces nonsensical copy

**Locations:** `speechrelay-play/src/lib/speakers.ts:24`–`:27`;
`src/app/static-sections.tsx:19`, `:35`–`:39`; `src/lib/messages.ts:30`.

Rendered the copy independently for every configured value 1..8. Values 2..8 have the
correct titles, participant counts and `min(limit,4)` simultaneous limit. Value one
renders “talk with up to 0 other people”, “1 speakers”, “1 people” and “1 voices”.
The new repository tests exercise request counts but not this copy branch. The review
probe fails for one and passes the other seven values.

**Fix:** use an explicit solo phrase and singular nouns for one. Keep the shared module
small and independent of session/audio code, and add a render test covering 1, 2, 4, 8.

### 7. P3 — Operator prose still describes the old default and overstates the Slurm receipt

**Locations:** `dicon_serve/docs/research/HEAT4_INTEGRATION.md:19`–`:23`, `:35`, `:52`;
`dicon_serve/docs/DECISIONS.md:17`–`:20`;
`speechrelay-play/AGENTS.md:187`.

The integration note says “default engine” accepts 1..4 and invalid control config falls
back to two; the code now defaults to HEAT4/1..8 and invalid control config falls back
to eight. Play's agreement still says it requests two by default.

The blanket “kept real time” description of Slurm 15856 omits the measurement boundary:
engine RTF .941 with near-flat simulated inference lag, but instrumented wall RTF 1.013;
the earlier repetition was .948 wall RTF. These were one-session cluster experiments,
not fleet-capacity proof. The subsequently saved 120 s fleet receipt is useful separate
evidence; it should be cited as such, with its layout and seven-identity limitation.

**Fix:** correct the stale prose and distinguish engine timing, instrumented timing and
actual fleet evidence without changing the recorded owner decision. Keep quality and
eight-identity recovery explicitly open.

## What passed review

- Missing artifact fails before app construction, without a fallback or secret in the
  error. Defaults resolve to HEAT4/int8, one process session, four rows, eight identities.
  Explicit `dicon` still selects the legacy artifact/capacity path. The legacy config
  field `heat4_precision=fp32` does not dequantize its already-int8 artifact.
- HEAT inference source matches the lane archive. The default flag selects the existing
  per-channel ASR quantizer; N3 remains fp32 and the decoder/joint exclusion is unchanged.
  Strict restore/hash/policy gates remain. No prequantized HEAT artifact was claimed built.
- **224 entitlement combinations passed:** all 1..8 grants versus engine-supported
  integer/auto requests, malformed scopes, old-engine refusals, plus minimum-of-multiple
  grants and static-principal TS refusal. `speakers_8` is refused by `dicon` even when the
  requested count is two. Auto requires eight under HEAT. No widening found.
- Both consumer contract files are byte-identical to core; metadata hash matches.
  `supplier_git_revision=24fe04c` is the parent of fixture commit `929bb2c`, as STANDING
  requires. Schema policy, worker policy test and consumers agree on `speakers_8`.
- Control's vendor header names `929bb2c`; its body matches core exactly, SHA256
  `b89260fd7178ae9186db0414f96767e20334bc553660679e0accfb9b702d6ca9`.
  No Table behavior change or additional key material logging found.
- `speakers.ts` imports no session/audio/server modules. Explicit public env access
  preserves Next's build-time substitution. The session and worklet remain dynamic
  imports from Start. On the **existing main-checkout build**, session code is chunk 917,
  worklet code chunk 935, neither in initial HTML scripts; first-load JS is 188.5 KiB
  gzipped against 200 KiB. This is artifact inspection, not a successful new build.
- Inspected the supplied completed screenshots at 375, 768 and 1440: seven named/color/
  shape labels, readable controls, no apparent horizontal clipping. They confirm the
  fragmentation above. The saved script focuses Start and activates Enter; I did not
  independently exercise a full keyboard traversal or browser copy/download.
- Staging scripts retain the original authentication/mount configuration, select one
  16-core/24 GiB container and raise tmpfs to 4 GiB; the predecessor systemd services
  were stopped. The bridge performs no token handling and grants no admin bypass.
  These are script/receipt findings, not inspection of current running containers.

## Independent checks and limitations

Checks run from scratch copies of the exact commits, using existing local dependencies
and no `.env` files. A restricted sandbox applies to this follow-up; the orchestrator's prior
830/288/538 results are **not** reused as results of this review.

| Check | Independent result / receipt under `review-2/` |
|---|---|
| Core full pytest with requested SDK PYTHONPATH | attempted; stalled after 176 reported passes, interrupted; `core-tests.log` |
| Core targeted HTTP/WS suite | bounded 120 s attempt stalled entering TestClient; `core-focused.log` |
| Core non-transport reviewed functions | 24 passed, 14 deselected; `core-reviewed-functions.log` |
| Core Ruff / format | pass; `core-ruff.log`, `core-format.log` |
| Play format / lint / typecheck | pass; `play-{format-check,lint,typecheck}.log` |
| Play full tests | 236 passed, 52 failed in subprocess-based governance/vendor checks; `play-test.log` |
| Play new review probes | 7 pass, 2 expected failures (solo copy, unknown loss); `play-review-probes.log` |
| Saved live-event reducer replay | pass; `play-live-replay.log`, `live-replay-summary.json` |
| Play fresh build | blocked: cannot parse TypeScript subprocess output; `play-build.log` |
| Bundle budget on existing main build | pass, 188.5/200 KiB; `play-existing-build-bundle.log`, `bundle-boundary.json` |
| Control format / lint / typecheck | pass; `control-{format,lint,typecheck}.log` |
| Control full tests | 484 passed, 54 failed (subprocess/interop); `control-test-complete-copy.log` |
| Control fresh build, placeholder DATABASE_URL | same subprocess/build failure; `control-build.log` |
| Startup/scope/contract/vendor probes | pass; `review_probe.py`, `review-probe.json` |
| Forwarder throttle reproduction | reproduced; `throttle_probe.py`, `throttle-probe.json` |

Node's `spawnSync` independently returns `EPERM` even for a trivial child that prints
123; governance tests cannot observe their child output. Both Next builds fail while
obtaining TypeScript `--showConfig` through that mechanism. Control has the same 52 subprocess-check failures as play and two worker-interop
timeouts at 60 s; all 25 playground route tests and the contract tests passed. Python fault dumps show
TestClient waiting for its AnyIO portal, and file-keystore async tests waiting for a
thread completion while the event loop sleeps. The transport/full-tier checks therefore
remain unverified in this environment; no production fix is inferred from those stalls.

No new model run was needed to compare the unchanged inference code, and none was run
on the login node. I did not submit a replacement capacity benchmark, contact the demo,
inspect credential files, or verify current NSG/container/timer state. The saved one-
session backend result reports 120 s, lag p50 .49/max 1.43 s, completion and seven labels;
the UI receipt reports 125.30 s, seven finals, no errors, normal close. These confirm
execution, not eight-identity recovery or a matched quality gate. The two-session script
launches two clients, but its saved result file contains only one client summary, with
max lag 21.49 s; do not claim both completed from that file alone.

The screenshot inspection follows the [SpeechRelay UI skill](/home3/adnan/repos/SpeechRelay/.agents/skills/speechrelay-ui/SKILL.md).
Its [screenshot reference](/home3/adnan/repos/SpeechRelay/.agents/skills/speechrelay-ui/references/screenshot-critique.md)
says: “A lane hands socket/browser work to the orchestrator under DELEGATION.md.”
Saved evidence was read without starting a browser or server. Legal copy approval, #251 rollout, unknown rendering,
readable grouping, and the still-open quality/eight-identity gates remain outstanding.
