# HEAT4 integration lane — 2026-09-27

Implementation is ready for orchestrator review in the three assigned, uncommitted
worktrees. Acceptance is incomplete: neither precision sustained real time on eight
cores, real inference recovered seven of eight source identities, and the matched
quality gate does not establish equivalence. Do not promote or change defaults.
No commit, push, deployment, cloud mutation or GitHub mutation was made.

## Evidence locations and scope

- `S` below means this report's directory; all fast-test and mutation logs are there.
- `E` means `/home3/adnan/exp/heat4-integration-20260927/`.
- Core base: `42b742db626ef8631c60b18cb9a4365bf18176f0`; play base `5bb56eb`; control base `d8a153a`.
- `S/SPEC.md` is the decided-spec checklist. Source was reviewed separately after implementation.
- `E/final-source.tar`, `.patch` and `.json` preserve final core source, including new files.
  Final tracked diff SHA256: `b0fe2a95ed1a6a4846ad97b2a3b69e6e4789f8f8480bbbf914a7a85a97ff804c`.
  Archive SHA256: `7262b4c5589ae3dc561f4ca9fb4ddf75cfa61f49365ee47d03a68dec134f7379`.
- These are explicitly owner-authorized commit-free experiments, not clean-commit receipts.
  Every model report records base, diff hash and individual Python source hashes.
  Earlier runs used earlier reviewed working revisions; final timing repetitions use the archive's diff.
- `E/slurm-accounting.txt`, job scripts, harness sources and JSON results preserve provenance.
  No models or benchmarks ran on the login node. CPU-only fast tests and scoring aggregation did.

## Changes by repository

Core (`/home3/adnan/repos/SpeechRelay-lanes/heat4-core`):

- `service/config.py`, `server.py`: optional `DICON_ASR_ENGINE=heat4`, artifact path and explicit
  `DICON_HEAT4_PRECISION=fp32|int8`. Default remains DiCoN with its existing prequantized artifact.
  New config fields are appended to preserve positional construction.
- `service/heat_artifact.py`, `model/loading.py`: verify adjacent manifest policy and exact checkpoint
  SHA256 before strict restoration. Existing default restoration behavior is unchanged.
- `service/heat_engine.py`, `streaming/heat_router.py`, `heat_attribution.py`: in-process pinned N3 fp32,
  four lazy ASR streams, eight identities, least-recent routing, full-span attribution and 1.28 s
  past-only fallback. No NeMo subprocess. HEAT is MT-only and refuses TS at admission.
- `service/real_engine.py`: extract conditioning/publication hooks; row time origin defaults to zero.
  HEAT late rows use session-relative word times. Existing engine timestamp behavior stays unchanged.
- HEAT partials publish committed words only. Pending-word watermarks preserve physical-speaker order;
  finals preserve the already-published order, including equal start times. Ownership history is bounded.
  Overflow emits `speaker.update` with `unknown`, null slot and `suppressed`; metrics count it and
  interference masks retain it. Ambiguous words use the existing `unknown` transcript attribution.
- `service/app.py`, `protocol.py`, `scheduler.py`: HTTP, WebSocket, file admission and entitlements
  permit 1..8/auto only for HEAT. Default engine retains 1..4/auto; malformed scopes fail closed.
  Metadata exposes engine and limits. HEAT reserves four rows even when expected count is one or two;
  batch size remains at most two. Speaker-update slots cover all eight released N3 slots.
- `service/keystore.py`: insert-only key IDs checked against raw file rows, including fences, inside
  the locked atomic mutation. Table behavior is unchanged. Update vendor pin in its test.
- `contracts/v1/` and `tests/test_contract_fixtures.py`: regenerate canonical fixtures with explicit
  engine policies. Supplier revision is the base/parent under STANDING, not an invented new commit.
  Only metadata and fixture copied to consumers; both are byte-identical in all three trees.
- `tests/test_heat_serving.py`, `test_heat_integration.py`, `test_keystore.py`: behavioral regressions.
  Existing quota/service test setup uses explicit mutation instead of the now-insert-only `_put`;
  the contract scheduler stub supplies config. `docs/research/HEAT4_INTEGRATION.md` documents the opt-in.

Play (`/home3/adnan/repos/SpeechRelay-lanes/heat4-play`):

- `src/lib/transcript.ts`, `src/app/playground.tsx`: keep labels 0..7 and include them in the legend.
- `src/app/page.module.css`: map slots 4..7 to existing speaker color tokens 5..8. Eight legend shapes
  use the established shape vocabulary. No `src/design/` edits or public copy changes.
- `src/lib/session.ts`: strict 1..8 `NEXT_PUBLIC_PLAYGROUND_MAX_SPEAKERS`, default two.
- `.speechrelay/manifest.json` names the env; `AGENTS.md` corrects the obsolete four-slot invariant.
- Three test files cover late slot-five replacement, labels four/seven in rendered JSX legend and the
  shared copy/download serializer, all eight labels, ninth rejection and configured request counts.

Control (`/home3/adnan/repos/SpeechRelay-lanes/heat4-control`):

- `src/app/api/playground/token/route.ts`: strict integer 1..8 `PLAYGROUND_SPEAKERS`, default two;
  invalid values log a fixed message and still issue the default grant. Values are never logged.
- `.speechrelay/manifest.json` names the env. `tests/playground.test.ts` covers valid and invalid values.
- Official `scripts/revendor-keystore.sh` copied the fence fix; header intentionally names base `42b742d`.
  Orchestrator must re-vendor after committing core, as requested. No other control behavior changed.

## Verification and failing-first evidence

| Check | Result | Receipt in S |
|---|---|---|
| Untouched play: format, lint, typecheck, test, build | all pass; 24 files / 278 tests | `play-base-*.log` |
| Final core fast tier, SDK PYTHONPATH supplied | 829 passed, 14 skipped | `core-final.log` |
| Core Ruff check and format check | pass, 155 files formatted | `ruff-check.log`, `ruff-format.log` |
| Contract and governance recheck | 25 passed | `governance-final.log` |
| Final play five checks | all pass; 24 files / 288 tests | `play-final-*.log` |
| Control five checks, testTimeout=60000 | all pass; 58 files / 538 tests | `control-{format-check,lint,typecheck,test,build}.log` |
| Final control formatting and contract recheck | pass; 3 contract tests | `control-final-*.log` |
| All three `git diff --check`; both consumer fixture byte comparisons | pass | performed after final edits |

Control build used the requested placeholder DATABASE_URL. Control's 529-test baseline is owner-supplied,
not independently remeasured. Core's SDK-enabled baseline accounts for two fewer skips than the stated
801/16 baseline. No fabricated baseline, CI result, deployment result or clean-tree doctor receipt.

Every new regression was observed red against old code or a compiling test-only mutation:

| Regression | Red evidence / method |
|---|---|
| Existing credential and raw fence ID collisions (2 cases) | `fence-red.log`: forced ID on old keystore; both fail |
| Eight labels, late slot 5, legend/export labels 4 and 7 | `play-red.log`: four failures with original filters |
| Play configured counts (7 env cases) | `play-env-red.log`: compiling constant-two mutation fails valid 1/8 branches; invalid branches preserve old default |
| Control env (9 cases) | `control-red.log`: original hardcoded scope/log behavior fails all nine |
| HTTP/WS 5/8/auto gates (6 cases) | `heat-admission-red.log`: substitute legacy request models |
| Entitlements valid 5/8, auto, malformed and legacy denial (6 cases) | `heat-scope-red.log`: legacy scope ceiling breaks valid 5/8; negative cases guard unchanged fail-closed behavior |
| Manifest SHA and policy | `heat-artifact-red.log`: bypass verifier; expected rejection fails |
| Four-row reservations for expected 1/2 (2 cases) | `heat-reservation-red.log`: legacy config behavior admits overload |
| Server precision wiring | `heat-precision-red.log`: force quantization off |
| Eight identities/four rows/session isolation; late global word attribution | `heat-owner-red.log`: force owner zero |
| Lazy rows/overflow visibility | `heat-overflow-red.log`: remove unknown events |
| Expired pending ownership without guessing | `heat-owner-red.log`: force owner zero |
| Chunk-invariant routing | `heat-routing-red.log`: reset router at each push |
| Pending words block only their owner's later words | `heat-watermark-red.log`: force premature flush |
| Equal-start final order | `heat-final-order-red.log`: original final sorting reorders published words |
| Engine contract policy | `heat-contract-red.log`: legacy model rejects configured eight identities |

`S/heat_mutation.py` holds the compiling mutations; they never alter production source or Slurm runs.
Green results are the final suites plus `heat-review-green.log` (23 focused tests). Existing unchanged
negative/default parameter branches need not fail a mutation that only removes the new positive behavior.

## M1: matched profile quality gate

Five fixed recordings, 600 seconds and 1,580 reference words per arm: exact demo PCM plus first two
eligible AMI-SDM and first two NOTSOFAR recordings, each cut to 120 seconds and at most four speakers.
`E/quality.py` and each report preserve selection, references, explicit parameters, hypotheses and events.
All use the same ordinary hashed ASR artifact, blank bias 0.5, selector and eight pinned physical cores.
SF: chunk12/right4/left1/fifo188/cache188/update144. N3: chunk8/right2/left0/fifo264/cache264/update222.
N3 stays fp32. Context alone distinguishes each diarizer's two arms.

| Arm / job | Context | cpWER % | tcpWER % | DER proxy % | RTF | Peak RSS GiB | Word-delay p50/p95 s |
|---|---|---:|---:|---:|---:|---:|---:|
| A SF / 15842 | 70,13 | 28.86 | 29.11 | 25.81 | .505 | 3.118 | 2.66 / 4.98 |
| B SF / 15843 | 70,9 | 31.01 | 31.33 | 25.81 | .562 | 3.068 | 2.52 / 4.69 |
| C N3 / 15844 | 70,13 | 27.34 | 28.86 | 22.98 | .824 | 3.063 | 2.38 / 4.98 |
| D N3 / 15845 | 70,9 | 27.34 | 28.67 | 22.98 | .712 | 3.100 | 2.03 / 9.20 |

Reports: `E/quality-{A,B,C,D}-{job}.json`; aggregate and paired intervals: `E/summary.json`.
10,000 paired recording bootstrap draws, seed 20260927, D−A: cpWER −1.52 pp, 95% interval
[−22.08,+16.84]; tcpWER −0.44 pp [−21.77,+19.61]. D−C tcpWER −0.19 pp [−1.72,+2.57].
B−A tcpWER +2.22 pp [0.00,+3.66]. These broad intervals do not establish noninferiority.
DER is an 80 ms word-derived activity proxy, zero collar with overlap and optimal speaker mapping,
not gold diarization-segment DER. Delay uses greedy exact-word matches within five seconds under the
DER speaker mapping, not a full reference alignment; counts A/B/C/D: 1072/1055/1031/1009.
The D p95 delay is worse. A gold DER/full committed-word alignment gate remains unverified.
No quality-loss threshold was invented: **the requested quality gate is not established as passing**.

## M2/M3: exact HEAT4 export, whole process, 120 seconds

`E/eight-120s.{wav,json}` documents a reproducible synthetic mix: first eight sorted LibriSpeech
`test-clean` speaker directories in the existing LibriMix data tree, sorted recordings concatenated
and truncated to 60 s per source, gain 0.25. First four sources fill minute one, next four minute two.
There are eight distinct source identities and at most four simultaneous source voices. This is a
throughput stimulus, not an accuracy reference or proof of eight correctly recovered identities.
Export SHA256: `279b4791756af1f4fc568fdc96cb6dfd036586cead5dab00b339c29f0fc437db`.

Final source repetitions (`E/engine-{job}.json`), one session per allocation, Torch 2.6 CPU on
Intel Xeon Gold 6238R; affinity and allocated CPU counts recorded. The jobs shared Slurm nodes with
other allocations, not cores. This is not the Azure F16als_v6 CPU and not a two-container fleet test.

| Job | Precision / cores | Wall / engine RTF | Partial lag p50/p95 s | Final lag s | Lag slope s/s | Load RSS / stream RSS / stream PSS GiB |
|---|---|---:|---:|---:|---:|---:|
| 15853 | fp32 / 8 | 2.040 / 1.839 | 49.33 / 97.98 | 101.63 | +.882 | 5.375 / 3.766 / 3.591 |
| 15854 | fp32 / 16 | 1.261 / 1.203 | 9.56 / 22.71 | 25.28 | +.208 | 5.380 / 3.834 / 3.583 |
| 15855 | int8 / 8 | 1.140 / 1.066 | 3.66 / 12.74 | 12.34 | +.141 | 5.365 / 2.456 / 2.392 |
| 15856 | int8 / 16 | 1.013 / .941 | .98 / 1.29 | 2.83 | +.00076 | 5.365 / 2.502 / 2.327 |

Wall RTF includes whole-process memory sampling after every 320 ms input chunk; engine RTF excludes
that instrumentation. Lag is a simulated paced arrival queue from measured per-chunk service time,
not measured network/client lag. Slope fits 30..119 s. RSS load peak is process high-water; streaming
RSS/PSS are sampled whole-process peaks. Loading PSS peak was not continuously measured.
Earlier repetitions 15834/15835 fp32 had wall RTF 1.169/1.158 (8/16 cores); 15840/15848 int8 had
1.299/.948. Full lag/memory results remain in `summary.json`; variability is material, not discarded.
All final runs produced seven known labels (0..6); eight-core int8 also produced `unknown`.
That unknown bucket is **not** an eighth identified speaker. No real eight-identity acceptance proof.

Fp32 failed on eight cores before int8 was submitted, satisfying M3's trigger. Int8 quantizes only ASR,
per channel; N3, decoder and joint stay fp32. Neither precision passes eight-core real time. Sixteen-core
int8 has near-flat inference lag but marginal instrumented wall RTF and no two-container proof.
**Recommendation: no serving promotion; retain explicit opt-in precision and existing defaults.**

### Accuracy after quantization: identical 24 held-out windows

Same exported ASR, live N3 and serving attribution, blank bias 0.5, context70,9; all on eight cores.
`E/heldout-summary.json` verifies 24 distinct matching windows, 17 recordings, 4,883 reference words.

| Precision | Jobs (8 windows each) | cpWER % | tcpWER % | Difference from historical DiCoN 31.23% |
|---|---|---:|---:|---:|
| fp32 | 15837, 15849, 15850 | 29.879 | 31.108 | −0.122 pp |
| int8 | 15841, 15851, 15852 | 29.838 | 30.862 | −0.368 pp |

Per-job paths: `E/quality-heat4-{job}.json`. Int8−fp32 tcpWER −0.246 pp, paired recording bootstrap
95% interval [−1.094,+0.496]; cpWER interval [−.813,+.640]. No significant improvement claimed.
Historical 31.23% uses the same windows but different saved conditioning/profile; it is a reference,
not a newly measured matched live ordinary-DiCoN baseline. Sixteen-core int8 accuracy is unmeasured;
its synthetic transcript differs from eight-core int8, so do not infer identical accuracy across threads.

## Real WebSocket proof, failures and remaining work

- Strict export load 15830 passed; exact-engine `--limit 8` smoke 15831 passed (8 s, not capacity).
  Held-out fp32/int8 first-eight-window smokes 15837/15841 passed before remaining shards.
- Localhost service WebSocket runs 15846 HEAT (eight requested identities) and 15847 default (two)
  passed lifecycle, schema, stable text and exactly-once completion checks on 120 s PCM.
  `E/websocket-{heat4,dicon}-{job}.json`. Input was half real time to isolate lifecycle behavior;
  these are not real-time serving evidence. HEAT returned seven known labels; default returned two.
- Failed attempts retained: 15828 compute node could not read login `/tmp`; 15829 Python 3.10 lacks
  `hashlib.file_digest`; 15832/33 selected an alignment-only data root; corrected before measurements.
  15836 used a positional Lhotse truncate call; rerun as 15842. Initial full-speed WS 15838 hit keepalive
  timeout; 15839's checker incorrectly disallowed coalesced partials. The checker now validates gaps
  correctly; slower successful runs do not erase the earlier liveness failure.
- Playground still does not render `unknown` transcripts or overflow updates. Wire/metric visibility
  is implemented; user-visible overflow needs a separate rendering/copy decision under the no-copy
  scope. This part is stopped and explicitly documented, not claimed complete.
- No browser/screenshots or keyboard visual acceptance was performed. The workspace
  [UI skill](/home3/adnan/repos/SpeechRelay/.agents/skills/speechrelay-ui/SKILL.md) requires rendered
  evidence; its [screenshot reference](/home3/adnan/repos/SpeechRelay/.agents/skills/speechrelay-ui/references/screenshot-critique.md)
  says: “A lane hands socket/browser work to the orchestrator under DELEGATION.md.”
  The explicitly authorized Slurm localhost WS checks above are the narrow exception requested here.
  JSX legend tests and shared export serialization are verified; actual browser copy/download clicks
  and 375/768/1440 px visual evidence remain with the orchestrator.
- Orchestrator must review final files, rerun required checks, commit, re-vendor against that commit,
  and decide the missing acceptance work. No external state or serving configuration was changed.
