# Independent review — session 17 and the parallel #249 change

Reviewed 2026-09-27. Core `42b742d`, control `d8a153a`, play `5bb56eb`.
**The goal is only partly being applied correctly. There is a reproducible N3
frontend integration regression, and the rollout plan lacks a matched quality
gate. The available recordings do not establish an overall accuracy regression
or its size.** The keystore work is substantially sound and is unrelated to
transcript quality. Do not interpret the successful demo smoke as quality acceptance.

| Question | Verdict |
| --- | --- |
| 1. Degradation and its cause | **Partly:** real defects and poor output; no controlled before/after accuracy or word-latency measurement. |
| 2. Fit to the owner's goals | **Partly:** sensible cluster-first direction; wrong ONNX profile assumption and incomplete HEAT4 adoption criteria. |
| 3. Keystore/control correctness | **Partly:** Table fixes and control changes are correct; a local file-store fence hole remains. |
| 4. Live-action safety and record | **Partly:** recorded authorizations cover the principal actions; demo recovery/cleanup and upload audit evidence are incomplete. |

Severity: **High** blocks rollout/acceptance; **Medium** needs correction; **Low** is limited scope.
Paths are workspace-relative unless a repository/branch is named.

## 1. High — N3 speaker labels can disappear from the playground

Core now selects among eight slots (`dicon_serve/dicon_serve/service/speaker.py:61`)
and emits the actual slot number (`service/real_engine.py:707`). The four-row
cap limits the number admitted, not their numeric IDs. A two-speaker session
can legitimately select slot 7. Play accepts only `speaker_0`–`speaker_3`:
`speechrelay-play/src/lib/transcript.ts:152`, with early returns at 175 and 204;
`src/app/playground.tsx:993` also filters the speaker legend.

**Reproduced offline:** a two-speaker selector admits `(7,)`; the actual play
reducer retains a synthetic `speaker_0` final but drops `speaker_4` and
`speaker_7` finals. See `reproduce.py`, `reproduce.mjs`, `reproduce-results.txt`
beside this report. This loses displayed and exported words without an error.
Neither saved demo encountered it: both used slots 0 and 1 only.
**Fix:** make internal-slot identifiers and public identities consistent across
worker, protocol fixtures, reducer, legend and exports. Supporting eight possible
IDs does not itself authorize eight simultaneous served speakers. Preserve the
current admission limits, test late replacement into slots 4–7 end to end, and
update play's obsolete four-slot invariant. Do not simply reuse a public label
for a different person without an explicit identity policy.

## 2. High — the quality comparison needed for the goal has not been done

`dicon_serve/docs/reviews/N3_800MS_REVIEW.md` and the adjacent evidence JSONs
explicitly exclude cpWER, capacity and measured word latency. The UI/backend
checks assert lifecycle, nonempty finals and two labels, not correctness.
`n3-249/ui-e2e.mjs:33` accepts that smoke; `backend-e2e.sh` likewise does not
score words or speakers. **I found no matched cpWER/DER measurement of the
merged N3 + `[70,9]` + 8:2 configuration against the old SF + `[70,13]` defaults.**
Research HEAT/N3 scores and native/private probability parity do not supply it.
The old evidence is stronger for endurance, but not a matched accuracy control:

- `2026-09-24/rollout/live-vs-decode.json` proves final-tail agreement with an
  offline decode of the same cut, on AMI/MLC clips. It is not reference WER.
- `2026-09-24/fleet-pass-6/recorded-1440.png` already contains alternating short
  blocks and the one-word block “outside”, on a different, repeated café clip.
- `2026-09-25/long-session-245/README.md` documents an actual SF identity move
  from slot 1 to slot 2 at 25.8 minutes. The selector fix recovered words under
  a new label; it did not establish stable real-person identities.
- `2026-09-25/soak-53/soak.json` supports four completed long SF sessions with
  flat partial lag; the word-count rule is not DER or WER. There is no equivalent
  long N3 run. `rollout-245-246/` is likewise old-model evidence.
**Required measurement:** on Slurm, freeze the same source, production ASR
artifact/hash, blank bias 0.5, precision, selector and audio for four arms:
(A) SF 12:4/left1/cache188/update144 + `[70,13]`; (B) same SF + `[70,9]`;
(C) N3 8:2/left0/cache264/update222 + `[70,13]`; (D) same N3 + `[70,9]`.
Explicitly set every old parameter: loading an SF checkpoint into today's
`PipelineConfig` alone leaves the new cadence/cache defaults in place.
Score the exact demo PCM plus fixed AMI-SDM, NOTSOFAR and LibriMix evaluation
subsets: cpWER, speaker-attributed tcpWER, DER components with fixed overlap/
collar rules, and paired uncertainty by recording. Save per-speaker words,
slot probabilities and swaps. Measure committed-word delay against reference
word ends, partial lag, RTF, CPU and peak RSS under fixed physical-core affinity.
Add a ≥120 s concurrent run and a long identity-retention run before inheriting
old capacity. Agree a quality-loss budget before choosing the configuration.

## 3. High — the chosen HF ONNX build is not an 800 ms serving candidate as shipped

The [s0undy card](https://huggingface.co/s0undy/nemotron-3-diarization-onnx-int8)
and [upstream export card](https://huggingface.co/beshkenadze/nemotron-3-diarization-onnx)
specify a **fixed offline profile**: 30.4 s input, chunk340/right40, FIFO40,
cache264; mel extraction and cache updates live outside the graph. Calling it
“one streaming step” does not mean it accepts our 8:2/FIFO264 profile. Its 107 MB
file size and Swedish evaluation do not establish our latency or accuracy.
**Fix:** reject this exact binary for the 800 ms rollout unless a new export
supports and validates 8:2/cache264/FIFO264/update222. Compare that export to its
own fp32 reference AND the served `.nemo` baseline; upstream reconstructs fp32
weights from a different weight representation. Pin artifacts and runtime,
check cache compression, ragged sessions and final tails, then score English
meeting accuracy. Current PyTorch `quantize_diar` is a sensible first experiment,
not a measured winner. `pipeline.py:223` quantizes Linear layers in place.
The blanket hardware dismissal of all alternatives is too strong.
[GGUF's card](https://huggingface.co/audio-cpp/Nemotron-3-Diarization-GGUF) describes
streaming support in another runtime; [LiteRT's card](https://huggingface.co/litert-community/Nemotron-3-Diarization-LiteRT)
has an actual low-latency graph. Neither is a drop-in replacement or proven on
our AMD host. Excluding them initially for integration cost is reasonable;
claiming all are intrinsically incompatible with our hardware is not established.
MLX/Core ML are poor fits for this Linux x86 deployment. Save a candidate matrix
with runtime, profile, CPU support, quality evidence and integration cost.
Pinned public cards and hashes are retained beside this report (`hf-sources.json`).

## 4. High — HEAT4 is trained, but the cited timing did not test those weights

The four-speaker public request cap is real (`service/protocol.py:42`,
`pipeline.py:117`); the playground's `speakers_2` scope is real
(`speechrelay-control/src/app/api/playground/token/route.ts:51`). They describe
current admission, not an intrinsic four-person limit of the proposed HEAT model.

`dicon_serve` branch `research/heat4-serving-20260924`,
`docs/research/HEAT_SERVING.md`, correctly says the prototype is not wired into
HTTP/public admission. Job 14535 took about 262 seconds per 240-second stream
with accumulating lag in its two-owner/four-core layout. But
`scripts/heat/benchmark.py:60` loads **the original int8 ASR artifact**, not
trained HEAT4. Its single eight-core-owner run 14503 processed 366.75 seconds
in 357.12 seconds, with variable lag and a 5.53-second final lag. Thus “HEAT4
cannot run in real time” is broader than the measurements warrant.
The selected checkpoint claim **is correct**: DiCoN_NTU branch
`research/heat-sot-refine-20260925`, `reports/refine/selection.json`, selects
14673/`weights_1024.pt`. The verified export manifest at
`/home3/adnan/exp/DiCoN_refine20260925/artifacts/heat4/manifest.json` specifies
four streams, least-recent routing, full-word-span attribution with 1.28 s
lookback, and FP32 `heat4.nemo`. No quantized export is recorded there.
Missing from the plan's acceptance: trained HEAT4 scored **32.54% tcpWER versus
31.23%** for ordinary DiCoN on the same 24 held-out windows; the documented paired
95% gap interval is +0.02 to +3.65 points. Its improvement over previous HEAT4
came from attribution, not recognition weights. There were 15 predicted overflow
speaker-frames despite reference overlap ≤4. See that branch's
`docs/HEAT_SOT_REFINEMENT_20260925.md`, “Independent test results”.
**Fix:** benchmark this exact export and attribution policy with N3 fp32 on
Slurm: HEAT4 fp32 first, int8 only if needed, including accuracy after quantizing.
Test eight identities with ≤4 overlap, predicted overflow, long pauses, late
speakers, timestamps, monotonic partials and final words. Report whole-process
memory and lag; older ASR-only or different-weight runs cannot answer “fits”.
Then implement service admission, transport, failure recovery and consumer ID
support. #251's body still accepts only an N3/800 ms rollout; its comment adds
HEAT4 without adding these acceptance criteria. HANDOFF tasks 3–4 should distinguish
the existing-ASR rollout from the eight-person HEAT4 integration milestone.

## 5. Medium — visible fragmentation is real, but “one-word finals” is wrong

Replaying both saved traces through the current reducer produces:

| Evidence | Partial events | Final events | Rendered turns | One-word turns |
| --- | ---: | ---: | ---: | ---: |
| `2026-09-27/n3-249/ui-events.json` | 56 | 2 | 15 | 5 |
| `2026-09-27/n3-demo/ui-events.json` | 59 | 2 | 17 | 6 |

Each run has one complete final per speaker, not many one-word finals.
`transcript.ts:157` creates turns in **partial-arrival order**, and finalization
preserves those boundaries. Overlapping voices and shorter ASR chunks can
therefore make the conversation look much more fragmented without a speaker
identity swap. The old screenshot shows this behavior too. No sustained identity
swap is established by these two N3 traces; same-word leakage is not proof of one.
There are real lexical errors. The clip sidecar identifies LibriSpeech sources
260/123286 and 2300/131720. Their local `*.trans.txt` references say “no land in
sight”, “Holborn Viaduct”, and “has resumed its sway”; the demo emits “no land in
paris”, “folkorn diagonal”, and “has received a sway”. The earlier N3 run also
misrecognizes the first two but gets the last phrase. These establish errors and
run variation, not a regression relative to SF on identical input.

**Most likely explanations, ranked by what is actually supported:**

- Fragmentation: the existing arrival-order renderer interacting with overlap
  and chunk cadence. **Fix:** use word timing/overlap-aware grouping, or provide
  a readable completed per-speaker view; preserve text and overlap information.
- Lexical degradation, if confirmed: reduced ASR context is the first variable
  to isolate. `dicon_serve/docs/ACCURACY.md:91` measured shorter contexts costing
  accuracy, but tested `[70,6]` and `[70,1]`, not `[70,9]`. N3 mask quality and
  its custom 8:2 cadence are equally uncontrolled here; use the four-arm test.
- The private 80 ms adaptation is less supported as a numerical bug:
  `n3_800ms_evidence.json` records native/private parity through compression;
  `scripts/check_n3_backend.py:27` sets the native output to the same 80 ms grid.
  However, its inputs are random features, not a real-speech accuracy test.
  Test real speech/tails and compare native 10 ms output reduced to the ASR grid.
- Eight internal slots are not truncated to the first four before conditioning;
  the selector caps admitted rows. The proven problem is the consumer's ID filter.
- Blank bias stayed 0.5, as `n3-249/backend-summary.txt` confirms. It is not a
  changed variable, though interactions can be tested after the main ablation.
- The synthetic overlapping audiobook clip and browser capture offset confound
  comparison with older café/AMI/MLC captures. Pin delivered PCM, not merely WAV.
The nominal buffer sum falls from 2.4 to 1.6 seconds; neither number is measured
word latency. Demo MT's 120.01 seconds in 122.899 seconds includes a paced sender
and flush (`n3-demo/backend-result.txt`); it is not an inference RTF benchmark.

## 6. Medium — memory figures are weight estimates, not process measurements
About 100M parameters × four bytes explains “~400 MB fp32”; an int8 artifact
near 107 MB makes “~110–120 MB” plausible for stored weights. Neither is measured
RSS per serving process. Activations, cache/FIFO, packed quantization state,
ASR, allocator and interpreter remain. `runtime.py:99` quantizes only Linear
layers. **Fix:** report file bytes and weight bytes separately from idle/warm/
peak RSS (and PSS across processes), with one and multiple sessions and CPU
identity recorded. Cluster results guide selection, not Azure capacity equivalence.

## 7. Medium — live actions were mostly authorized, but the demo audit is incomplete

- **Vercel/scan:** DECISIONS' 2026-09-26 grant covers the four variable-scope
  changes, two preview deletions and one bounded scan. `cutover-217/step3a.log`
  records 404s and production health; `scan.mts` performs reads only. The failed
  resume, nine missing projections and no writes are candidly recorded in
  `scan.log`, HANDOFF and #217. No evidence of an unauthorized repair was found.
  Older production deployments retaining the old writer are a recorded residual,
  not an enforced fence; SSO and a rollback warning do not remove that writer.
  **Fix:** retain the open cutover status until its full acceptance is evidenced.
- **Staging:** DECISIONS explicitly records the demo grant and account-key blob
  uploads/deletion. Account keys are much broader than managed-identity reads;
  their use is recorded, but the upload commands, deletion receipt and credential
  cleanup proof are absent from `n3-demo/`. No credential leak was established.
  `stage.sh:7` verifies the checkpoint; source.tar has no expected hash check.
  **Fix:** use scoped identity or short-lived scoped access where available;
  record source hash, blob names/deletion receipts and secret-file cleanup only.
- **Recovery/closeout:** `n3-demo/activate.sh:18` stops both systemd workers and
  starts replacements directly through Docker. No restore trap or supervisor
  restoration is supplied. The published model/image remain old. A reimage can
  revert the demo; the copied container config alone does not prove recovery.
  README/HANDOFF claim a 03:02Z timer, but no timer installation/result receipt
  is retained. HANDOFF also still says “No fleet window this session”.
  **Fix:** record the timer, failure/rollback procedure and eventual closure,
  hours and instance state. I did not inspect or close the live fleet. #249's
  earlier cleanup is separately recorded in `n3_azure_e2e.json`; it does not
  prove demo cleanup. The temporary VM mistake and its deletion are recorded.

## 8. Low — file-store tombstones survive physically but do not fence a collision

The Table changes are correct: `service/keystore.py:513` inserts, 649 treats a
row with neither salt nor digest as no credential, and 570 uses `query_entities`.
ETag consumption, Merge revocation and hashing remain intact. Control's vendored
body is byte-identical (SHA256 `da4eccfc…a7de7a08`). The opaque-marker fix keeps
the partition filter on every request (`inventory.ts:165`, 245); it does not
open a cross-partition read. The 60 s timeout changes a heavy test's budget only.
However, `_mutate` removes fences from the `keys` map (`keystore.py:387`) and
`FileKeyStore._put:421` writes unconditionally. Forcing an issuance ID collision
with a tombstone leaves two rows and a usable token. Reproduced through `issue`
and `verify`, without printing the token. This is a local-backend correctness
hole, not evidence of a practical random-ID attack or a production Table bypass.
**Fix:** check all raw IDs before insertion; refuse existing IDs atomically.
Add a forced-collision regression test, then re-vendor. Existing tests check
reading/preserving a fence, not issuance into it. The SDK fake also lacks a
mixed-partition query assertion; add one if relying on it for filter regression.

## Verification and limits
Fresh checks used scratch archives of the named commits: **58 core keystore
checks passed** with Azure Tables 12.7.0 over the offline transport; **48 control
checks passed** across inventory, interop and history continuation. Initial core
run skipped two SDK checks; installing the SDK into scratch and rerunning removed
both skips. Vendor bytes matched. Reducer/selector/file-fence reproductions and
saved screenshots were inspected; these are offline evidence, not live proof.
No model inference or new accuracy benchmark ran; no Slurm job was submitted.
GitHub issue #251 and recent #217 comments were read only.
No production endpoint, account session, `.env`, cloud state or fleet was touched;
no commit/push/issue mutation occurred. Full suites/builds and workspace doctors
were not run. Writes were limited to this report directory and `/tmp` scratch.
