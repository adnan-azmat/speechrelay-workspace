# #274: a speaker's last words held until they speak again

**Root cause (read in the code, confirmed by replay).** `WordAssembler`
(`dicon_serve/streaming/events.py`) closes a word only when the next word's
first piece (`▁…`) arrives or the row finishes. A speaker who stops leaves their
last word open; HEAT4 publishes only closed words, and the open word's frames
also hold that speaker's watermark (`heat.pending`). So the word appeared when
the same speaker next spoke, 5–36 s later on the live clip.

**Fix (core `dd4f9bf`, `c3244ca`).** `WordAssembler.close_if_idle` closes the
open word once `idle_close_frames` decoded frames follow its last piece; the
ASR scheduler applies it when set, and HEAT4 sets 13 frames (1.04 s). The
`dicon` engine keeps the old rule.

**Replay (Slurm 17626, clean `dd4f9bf`, served HEAT4 config at 8 threads,
0.32 s chunks).** `replay.py` / `replay.sbatch`; one JSON per clip and arm.
Lag = the partial's `audio_end_s` minus the word's end (both session time).

| clip | arm | words | max lag | words > 3 s | final words vs base | fragments |
| --- | --- | --- | --- | --- | --- | --- |
| `turns.wav` (#271 clip, 128 s, turns with 2 s pauses) | base | 247 | 36.08 s | 15 | — | 0 |
| | idle 6 / 10 / 13 | 247 | 2.64 s | 0 | identical | 0 |
| `mix_2spk_120s.wav` (overlapping speech) | base | 370 | 16.64 s | 14 | — | 0 |
| | idle 6 | 371 | 2.64 s | 0 | one word split | `ers` |
| | idle 10 / 13 | 370 | 2.64 s | 0 | identical | 0 |

Pieces of one word were at most 6 frames apart on the turns clip and 8 on the
mix, which is why 6 split a word; 13 leaves 5 frames of margin at the same
measured lag. The median lag (2.24–2.32 s) is the engine's ordinary partial
latency and did not change.

Not run: the 3600 s soak (#245's word rule over an hour); the 120 s mix's
identical final text is the evidence that the rule is untouched here.
