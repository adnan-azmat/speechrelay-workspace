# #245: where the second speaker's words went, 2026-09-25 (session 8)

Offline on Slurm, the byte-identical 3600 s soak clip (`mix_2spk_3600s.wav`,
`bfcc333d…`, rebuilt from seed 20260830, overlap 0.2) driven through
`RealStreamingEngine` in 0.32 s chunks as a two-speaker MT session, with
dicon_serve `scripts/diagnose_long_session.py` and
`slurm/diagnose_long_session.sbatch`. Model: `prequant_current` and the
Sortformer 4-speaker v2.1 checkpoint, 16 cores. All runs on clean trees.

| file | run | tree |
| --- | --- | --- |
| `before-15181.json` | Slurm 15181, 1177 s wall | `8994d71`: the harness with the old selector (a local revert, not pushed) |
| `after-15179.json` | Slurm 15179, 1205 s wall | `b638059`: the fix `dfc0dae` |

Each report has, per minute, the reference speech per speaker, each slot's
active frames, the selector's admitted slots and evidence, and committed words
per label (counted from partials by `audio_end_s`). The per-frame slot
probabilities (`report.probabilities.npy`, 720 KB) stay in
`/home3/adnan/data/TS_ASR/long_session_245/run-*/`.

## What happened

At 25.8 min Sortformer moved the second reference speaker from slot 1 to slot 2
(slot 1's active frames fell from 193 in minute 25 to 0 in minute 26; slot 2's
rose from 339 to 604). The old selector replaced an admitted slot only when a
new slot exceeded the weakest admitted slot's lifetime speech, so slot 2 waited
until 50.6 min and then replaced slot 0, the speaker still talking, while the
silent slot 1 stayed admitted until 57.6 min.

Second reference speaker's words per 5 minutes:

| minutes | before | after |
| --- | ---: | ---: |
| 20–25 | 662 | 662 |
| 25–30 | 63 | 495 (57 `speaker_1`, 438 `speaker_2`) |
| 30–35 | 7 | 544 |
| 35–50 | 1–15 | 512–635 |
| 50–60 | 500, 565 (`speaker_2`) | 601, 551 |

First speaker: unchanged to minute 50; before, it fell to 19 words in 50–55,
after, 291. With the fix the second speaker continues under the new label
`speaker_2` from 25.8 min, since that is the slot Sortformer now uses.

## Choosing the release window (`replay_selection.py`, `meeting-replay.txt`)

Selection replayed from the recorded probabilities matched the engine's swaps
to one frame (3038.1/3456.6 s against 3039.04/3457.6 s). On the soak clip,
fraction of active slot frames covered by an admitted slot: old 0.688; new with
a 10 s window 0.969 but nine swaps, the quieter speaker dropped in ordinary
pauses; 20 s 0.970, one swap at 1549 s; 30 s 0.967; 50 s 0.963. Chosen: 20 s.

Over the saved diarizer outputs in `cpu_eval_20260802/masks/sortformer_fp32`
(AMI 2, NOTSOFAR 4, LibriMix and LibriSpeechMix 5 each, MLC 2), requested
counts 2, 3 and 4: clips at their true count are unchanged; the mean over
the two AMI meetings rises when asked for 2 or 3 speakers (0.664 → 0.887,
0.880 → 0.957); one
NOTSOFAR meeting asked for 2 falls (0.596 → 0.463). Coverage is a proxy; no
cpWER was measured.

## Not yet shown

Production runs image `cuh`, without the fix. The approved next step
(DECISIONS 2026-09-25) is a rollout and a 3600 s production soak.
