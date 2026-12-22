# #279: a word's late piece after HEAT4's idle close is dropped

**Cause.** Since core `c3244ca` (#274), HEAT4 closes an open word after 13
decoded frames with no new piece. A piece of the same word that arrived later
had no open word to join, so it started a word of its own. On the 3600 s clip
that produced four fragments. #276's replay without the idle close (Slurm
17671) puts each gap between the fragment and the rest of its word at 15, 38,
57 and 239 frames:

| fragment | session time | without the idle close it was |
| --- | --- | --- |
| `ing` (speaker 0) | 1266.32 s | `rafting`, spanning 1247.2–1266.4 s |
| `ple` (speaker 1) | 1780.96 s | `example`, published 8.4 s after it ended |
| `ly` (speaker 1) | 3392.56 s | `registerly`, spanning 3387.44–3392.64 s |
| `ly` (speaker 0) | 3546.32 s | `widely`, spanning 3543.28–3546.4 s |

A longer threshold cannot cover 239 frames without undoing #274, and closing
only when the speaker's row is silent does not help, because these rows were
silent during the gap. The protocol cannot extend a published word.

**Fix (core `72ca03a`).** After an idle close, `WordAssembler` drops
continuation pieces until the next word-start piece. The staged fork used by the ASR
scheduler carries the state. The `dicon` engine never calls the idle close.
`tests/test_word_assembler.py` fails on the old code and when the fork's carry
is removed.

**Replay (clean `72ca03a`, served HEAT4 config at 8 threads; `replay.py` is
#274's with a count of dropped pieces; `replay.sbatch`, one clip per job).**

| clip | job | words | max lag | words > 3 s | fragments | dropped |
| --- | --- | --- | --- | --- | --- | --- |
| `mix_2spk_3600s.wav` | 17838 | 10,917 | end-of-stream only | 5 (as idle13, 17672) | 0 (idle13: 4) | `ing`, `ple`, `ly`, `ly` |
| `mix_2spk_120s.wav` | 17839 | 370 | 2.64 s | 0 | 0 | none |
| `turns.wav` (#271) | 17840 | 247 | 2.64 s | 0 | 0 | none |

Against #276's idle13 replay of the 3600 s clip (17672), the published words
differ only by the four fragments removed; nothing was added, and the late
words and the median lag (2.32 s) are identical. The five words over 3 s are
the `unknown` words flushed at end of stream, present before #274 as well.
The 120 s and turns clips give the same final text as #274's idle13 arm
(17626). The published words of `example`, `widely` and the two nonsense
words now read `exam`, `wide`, `raft` and `register`.

The live check is in `../ingress-278/` (the same window as #278).
