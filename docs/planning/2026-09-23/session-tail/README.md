# #233: long-session lag and words lost at Finish

Session of 2026-09-23. Core commits `fd30b1e`..`3cd3233` in `dicon_serve`.
Raw results stay on the cluster under `/home3/adnan/data/TS_ASR/session_tail/`.

## What was measured

| run | what | code |
| --- | --- | --- |
| Slurm 13970 | offline tail variants + 3 × 1× WebSocket sessions per clip, service pinned to 8 cores (one production worker) | `fd30b1e`, before the fix |
| Slurm 13971 | the same offline tail variants | `a56ea58`, with the fix |
| Slurm 13981 | balanced two-speaker windows, offline + 3 × 1× sessions | `edbef55` (tree of `e447979`), with the fix |
| Slurm 13982 | the regression test on the fix and on the old engine | `f0ebde5` / `fd30b1e` |
| live pass | 5 website sessions through play.speechrelay.online | deployed image, before the fix |

The artifact is a fresh hash-complete x86 build (Slurm 13969): the service
refuses an artifact without file hashes, and the older benchmark path no
longer exists.

Recordings: AMI TS3003b (1045 s, then 125 s), MLC English American (1165 s,
then 1230 s) and MLC English British (460 s), 120 s each. The first AMI and
American windows turned out to be nearly monologues (the second speaker had
0.6 s and 4.8 s), so 13981 replaced them with windows where the quieter
speaker has at least a third of the speech.

## Results

- **A (no right context at the final flush): confirmed, fixed.** Ending
  mid-word lost 2, 1 and 2 complete words in the three recordings (13970),
  including words that ended 0.3–0.6 s before the cut. Ending after silence or
  between words lost nothing. With 2.4 s of silence appended at the end of the
  stream (both models' lookahead), all three lose nothing (13971). The
  regression test fails on the old engine and passes on the fix (13982).
- **B (diarizer tail frames): refuted.** At completion the diarizer covered
  every frame of audio in every variant (0.0 s uncovered).
- **C (per-session growth): refuted within 120 s.** Lag medians per 10 s stayed
  0.86–1.60 s at service level and 1.26–2.07 s through the website. Fitted
  lag slopes were 0.000–0.003 s per audio second, under the 0.01 s/s policy of
  `benchmark_overload.py`. Server CPU per audio second doubles over the first
  ~60 s while the diarizer's caches fill, then stays flat. No partial was
  missed and no client audio was dropped in any run.
- **Cost of the fix:** Finish to completion rose from 0.31–0.46 s (13970) to
  1.25–1.43 s (13981).
- **Worker logs:** the worker now logs `session.completed` with its reason,
  audio seconds, finalization time, partials coalesced and whether the reader
  fell behind. `scripts/capture_worker_logs.sh` saves them before scale-in;
  DEPLOYMENT.md says to run it.

The owner's "growing lag and drops" did not reproduce, on the service or
through the website. The lost last words did, whenever the stream ends
mid-speech.

## Files

- `signin.mjs`: the owner's one-time sign-in on their own machine.
- `live-play.mjs`: the headless website runner.
- `analyze-live.py`, `live-summary.json`: the website runs' numbers.
- `*.png`: each website run's final page at 1440 px.
