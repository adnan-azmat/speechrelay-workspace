# #256: HEAT4 + N3 on one GPU

Session 19, 2026-09-27. Research only: the service stays CPU-only and no Azure
resource, quota request or spend was made. Owner decision at the close: stay on
CPU, explain the difference from the cluster, decide on GPU later.

## What ran

- Harness `gpuheat4.py` on one **NVIDIA A40** (46 GB, Ampere; node05/node06),
  torch 2.6.0+cu124, clean core `87ded7f`. It builds the served HEAT4 engine
  for the CPU and points it at `cuda:0`. Research-only departures, each forced
  by CPU assumptions in the serving code:
  - the fp32 HEAT4 export (`heat4.nemo`); the served int8 artifact is x86
    FBGEMM and cannot run on a GPU;
  - FDDT fusion off (its equivalence check builds CPU tensors; fusion is a
    proven-equal CPU speed-up);
  - the STNO conditioning moved to the GPU (`torch.from_numpy` in
    `_prepare_asr_work` makes a CPU tensor);
  - **N3 one session per call**: with two or more sessions in one N3 batch,
    torch 2.6's inductor cannot lower N3's compiled `flex_attention` on CUDA
    (15953, 15954). ASR still batches two rows per pass, as served.
  - On Turing GPUs (Quadro RTX 8000) the same compiled `flex_attention` needs
    80 KB of shared memory against a 64 KB limit, so it does not run at all
    (15944). Azure's T4 is Turing too.
- **Concurrency** (15956 fp32, 15957 bf16 autocast): N sessions of the synthetic
  eight-speaker 120 s clip in one engine, every 320 ms chunk of every session
  served by one engine call, after a 10 s warm-up. Audio arrives in real time
  and work queues behind it (the method of session 17's CPU runs); `queue`
  lag is that queue, `partial` lag is each partial's delay behind its audio.
- **Quality** (15955): one session per held-out window, the 24 windows and
  scoring of session 18. Output: `/home3/adnan/exp/gpu-heat4-20260927/`;
  `summarize.py` writes `summary.json`.

## Results

| sessions | fp32 queue lag p50 / p99 / end s | fp32 slope | bf16 queue lag p50 / p99 / end s | GPU memory GB (fp32) |
|---|---|---|---|---|
| 1 | 0.00 / 0.13 / 0.54 | 0.000 | 0.00 / 0.15 / 0.61 | 2.85 |
| 2 | 0.05 / 0.25 / 0.99 | 0.000 | 0.06 / 0.29 / 1.09 | 2.90 |
| 4 | 0.21 / 0.31 / 2.00 | 0.000 | 0.28 / 0.36 / 2.37 | 2.96 |
| 8 | 0.27 / 0.31 / **41.1** | 0.006 | 1.99 / 3.37 / 54.8 | 3.06 |
| 16 | engine error: "ASR preroll exceeded the retained audio lookback" | | same | |

**The same method on the CPU** (15958, the served build: torch 2.6.0+cpu,
pre-quantized int8 ASR, N3 fp32 batched; 16 physical cores of an Intel Xeon
Gold 6336Y, whole node reserved):

| sessions | queue lag p50 / p99 / end s | slope s per s | peak RSS GB |
|---|---|---|---|
| 1 | 0.15 / 0.47 / 1.74 | 0.001 | 2.90 |
| 2 | 1.37 / 3.34 / 5.56 | 0.027 (falls behind) | 3.14 |
| 4 | 41.7 / 94.3 / 100.0 | 0.858 (collapses) | 3.51 |

One CPU session keeps real time on 16 cores and two do not, which matches the
fleet (two lagged to 21.5 s on AMD). **Why:** the engine's compute per second
of audio, summed over sessions from the timelines, is 0.59 s for one CPU
session and 0.17 s for one GPU session, about 3.5 times less. It grows almost
linearly with sessions on both (CPU 0.99 at two, GPU 0.66 at four), because N3
runs one session per call on the GPU and ASR batches only two rows; a session
keeps real time while the total stays under 1.0. So the GPU's advantage today
is raw speed per session, not batching; batched N3 on CUDA is what could add
more.

- "end" is the last step: every session ends in the same step here, so the
  final flush of all of them lands at once. At 8 fp32 sessions streaming stayed
  real time (p99 0.31 s) but the shared end took 41 s; at 16 the engine fell
  behind its own retained audio and stopped.
- **bf16 is out**: no faster, and it changes the words (357 against fp32's 401
  on the clip, and different counts between identical sessions).
- **Quality, fp32 on the GPU**: tcpWER 31.11%, cpWER 29.88% on the 24 windows,
  the same as session 17's CPU fp32 ASR (31.11%) and 0.25 pp above the served
  CPU int8 build (30.86%), within noise; no window has identical hypotheses to
  CPU int8 (different precision and kernels). Single-session lag p99 ≤ 0.17 s
  in every window after the first, which carried the one-time compile (19 s).

## Price (Azure retail API, centralindia, Linux pay-as-you-go, 2026-09-27)

| VM | GPU | $/h | per concurrent session | status |
|---|---|---|---|---|
| Standard_F16als_v6 (served) | none | 0.626 | 0.626 (one session per VM, measured) | quota: 20 regional vCPUs, i.e. one 16-core worker |
| Standard_NV36ads_A10_v5 | 1× A10 24 GB | 4.48 | 1.12 at 4 sessions, 0.56 at 8 | quota 0; A10 not measured |
| Standard_NC24ads_A100_v4 | 1× A100 80 GB | 5.142 | 1.29 at 4, 0.64 at 8 | quota 0; not measured |
| Standard_NC4as_T4_v3 | 1× T4 16 GB | 0.579 | 0.29 at 2 | quota 0; Turing: N3's compiled attention does not run |
| Standard_NC40ads_H100_v5 | 1× H100 | 9.772 | — | quota 0 |

The per-session column divides the list price by a session count; only the
A40 counts above are measured, and no Azure GPU was. The A10 and A100 lines
assume the A40's four comfortable sessions (or eight streaming ones), which is
an assumption, not a measurement. Quota for every current GPU family in
centralindia is 0 (read with `az vm list-usage`), so any GPU needs a quota
request first.

## Recommendation

Stay on CPU. On today's code one GPU carries four sessions comfortably, and at
Azure list prices four sessions on an A10 or A100 cost more per session
($1.12–1.29/h) than the one-session CPU VM ($0.63/h). A GPU only pays if it
carries eight or more, which needs work first: batched N3 on CUDA (a newer
torch, or a non-compiled attention path), a finalization that does not stall
when sessions end together, and a measurement on the Azure GPU itself. The
cheap T4 would need N3's attention to run without the compiled kernel on
Turing. Separately: centralindia's 20-vCPU quota admits a single 16-core
worker, so the CPU fleet serves one playground session at a time until that
quota is raised.
