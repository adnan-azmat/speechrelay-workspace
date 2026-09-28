# Advisory: serve the N3 diarizer with less CPU, without hurting accuracy much, keeping latency low

You are advising the owner of SpeechRelay (a streaming multi-talker speech-to-text service) and the
orchestrator agent (Claude) who will run the experiments you propose. The owner's question, in
their words: "can we reduce cpu usage in N3 correctly without harming much of accuracy. seems like
n3 is the bottleneck for us. how can we serve N3 efficiently, while keeping latency low for our
users."

## Hard limits

- **Advisory and read-only.** Do not commit, push, deploy, change any cloud/Vercel/GitHub state,
  open network sessions to production, or edit any repository. Write only inside
  `/home3/adnan/repos/SpeechRelay/docs/planning/2026-09-28/n3-efficiency/` (your report, and any
  scratch scripts you draft for the orchestrator to run).
- Do not run models, benchmarks or containers on this login node (a shared machine). You cannot
  submit Slurm jobs from your sandbox; instead, propose exact experiments (commands or harness
  changes) for the orchestrator to run through Slurm. Light file reading, grep and `python -c`
  that imports nothing heavy are fine.
- Never print tokens, credentials or environment values; never read `.env` files.
- Do not invent measurements. Separate clearly: measured here (cite the file), published by
  someone else (cite the URL), and your estimate (say it is an estimate and why).

## What to read first

- `/home3/adnan/repos/SpeechRelay/dicon_serve/AGENTS.md` (serving invariants and traps) and the
  top entries of `dicon_serve/docs/DECISIONS.md` (newest first).
- The N3 serving code: `dicon_serve/dicon_serve/streaming/n3_backend.py`,
  `dicon_serve/dicon_serve/streaming/n3_private/` (vendored NVIDIA code: `sortformer_modules.py`,
  `transformer_encoder.py`, `transformer_encoder_utils.py`, `inference.py`, `components.py`,
  `packed_sequence.py`), `dicon_serve/dicon_serve/streaming/diarizer_batch.py` (the streaming
  scheduler and batching across sessions), `dicon_serve/dicon_serve/streaming/diarizer.py`,
  `dicon_serve/dicon_serve/pipeline.py` (`PipelineConfig`, the diarizer settings and
  `quantize_diar`), `dicon_serve/dicon_serve/service/heat_engine.py` and `real_engine.py`.
- Evidence (workspace `docs/planning/`):
  - `2026-09-27/n3-int8/README.md` and `summary.json` (N3 int8 vs fp32, this week).
  - `2026-09-27/gpu-heat4/README.md` and `summary.json` (CPU vs GPU, same method).
  - `2026-09-27/astra-review/REPORT.md` (your earlier review, including third-party N3 builds:
    ONNX int8, GGUF, LiteRT).
  - `2026-09-27/heat4-integration/` (how HEAT4 was measured).

## Facts already measured (do not re-derive; build on them)

- Served today: HEAT4 engine. N3 (`nvidia/Nemotron-3-Diarization`, revision `f667ed73`) in fp32,
  800 ms profile: `diar_chunk_len=8`, right context 2, left context 0, `fifo_len=264`, speaker
  cache 264, update period 222, `min_active_s=1.0`; HEAT4 ASR pre-quantized per-channel int8
  (x86 FBGEMM), `att_context=[70, 9]`, at most 2 ASR rows per batch, up to 8 speaker identities,
  4 recognized at once. One session per Azure `Standard_F16als_v6` (16 vCPU, AMD); two sessions
  on one VM lagged to 21.5 s on the fleet.
- Compute per second of audio on 16 Intel Xeon Gold 6238R cores (Slurm 15938–15940, 24 held-out
  60 s windows; jobs shared nodes, so ratios are reliable, absolutes a little slow):
  N3 0.47 s, ASR encoder 0.29 s, ASR decoder 0.03 s, other 0.02 s; total 0.81 s. With N3
  dynamic int8: N3 0.36 s, total 0.65 s. N3 step p50 268 ms (fp32) / 220 ms (int8).
- N3 int8 accuracy on the same windows: tcpWER 31.64% -> 32.21% at 16 cores, DER proxy
  21.58% -> 22.09%; paired bootstrap intervals include zero. Thread count alone changes every
  window's output (0.78 pp tcpWER between 8 and 16 threads).
- Same lockstep method on 16 physical CPU cores (Slurm 15958): 1 session flat, 2 fall behind,
  4 collapse. On one NVIDIA A40: 1–4 flat, 8 streaming OK with a 41 s shared end-of-stream step,
  16 failed. On CUDA, batching N3 across sessions fails to lower N3's compiled `flex_attention`
  (torch 2.6); on CPU, N3 uses eager flex_attention and batching works.
- Owner decision: SpeechRelay stays on CPU for now. Goal is more sessions per 16-core VM, or the
  same session on fewer cores, at similar accuracy and user-visible latency.

## What to answer

1. **Where N3's CPU time goes per step**, from the code (and from any profile the orchestrator
   should run to confirm): feature extraction, the Fast-Conformer pre-encoder/encoder, the
   Transformer layers over speaker cache + FIFO + chunk, the speaker-cache update, and Python
   overhead. Say which part scales with `fifo_len`/cache length and which with chunk length.
2. **Options to cut it, ranked by expected CPU saving per unit of accuracy/latency risk.**
   Consider at least: shorter FIFO or speaker cache; a longer chunk or less frequent diarizer
   steps (and the latency cost to users); reusing work across steps (for example caching
   projections/keys of the unchanged speaker cache, if the architecture allows it); batching N3
   across sessions on one VM; attention implementation on CPU (eager flex_attention vs SDPA vs
   a math path, `torch.compile` for CPU); threads and interop settings; quantization variants
   (dynamic vs static int8, per-layer mixed precision, leaving attention or the first/last
   layers in fp32); bf16 on the fleet's AMD CPU (does `Standard_F16als_v6`'s CPU support
   AVX-512 BF16/AMX-like acceleration? cite the source); ONNX Runtime export of N3's streaming
   step (see the third-party builds in your earlier report); a smaller or distilled diarizer;
   running N3 on fewer threads alongside ASR. Add anything better you know of, with sources.
   For each: expected saving (estimate, with reasoning), accuracy risk, latency effect, effort,
   and whether it keeps the served defaults in `dicon_serve/AGENTS.md` (changing a served default
   needs an owner decision; say so).
3. **An experiment plan the orchestrator can run on Slurm this week**, smallest first: exact
   configurations, which existing harness to reuse (`docs/planning/2026-09-27/n3-int8/n3int8.py`
   measures N3 step time, tcpWER/cpWER, DER proxy, word delay and identities on the eight-speaker
   clip; `docs/planning/2026-09-27/gpu-heat4/gpuheat4.py --cpu-cores 16` measures concurrent
   sessions per machine), what change each needs (describe it or draft it as a separate file in
   your report directory), acceptance thresholds you recommend (for example: tcpWER within
   about 0.5 pp of fp32 on the same thread count, DER proxy within 0.5 pp, word delay p95 not
   worse by more than a set amount, and two concurrent sessions flat on 16 cores), and how to
   keep runs comparable (same job, same thread count; the Intel cluster is not the fleet's AMD).
4. **Your recommendation to the owner**: the most promising path to two sessions per 16-core VM
   (or one session on 8 cores), in plain language a non-specialist can follow.

## Output

Write `REPORT.md` in the report directory: a one-paragraph answer first, then sections 1–4.
Cite file:line for code claims and URLs for outside claims. Keep it concise and concrete.
