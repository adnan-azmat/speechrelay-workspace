# #276: a 3600 s soak on image `cux` (idle word close, #274)

2026-09-30 (session 27). Window opened 09:52:12Z, `/ready` 200 at 09:55:30Z
(`window.log`); both workers on the template's `cux` digest (`images.log`).
One two-speaker session through `api.speechrelay.online`, eight speakers
requested, exempt token, client on a compute node (Slurm 17652, node02,
`soak.sbatch`), 09:56:41Z–10:56:46Z. The client now records each partial's
appended words (core `71a65bf`). It ran on `dicon-serve-0` and completed
with `end_of_stream`, `partials_coalesced` 0, `slow_consumer` false
(`worker-logs/`).

## Results

| check | result | file |
| --- | --- | --- |
| lag | p50 0.72 s, p99 0.88 s, max 1.58 s; slope after 30 s +0.00002 s/s; first/final minute median 0.69/0.75 s; no partial over 5 s | `lag-summary.txt`, `soak-3600s.log` |
| #245's word rule, per 5 minutes | passes in every bucket; label counts within 3 words of #261's per bucket (+6 over the hour) | `words-per-5min.json` |
| word publication lag (`audio_end_s` minus the word's end in the forced alignment) | 9,811 of 11,431 reference words matched; p50 2.12 s, p95 2.58 s, p99 2.77 s; 5 genuine words over 3 s (3.05–3.69 s); the scorer's three larger values (14.14, 11.65, 11.56 s) are false matches of "that" and "to the" to later phrases | `word-lag.json` |
| split words | **4 fragments from the idle close**: `ing` at 1268.48 and 3368.96 s, `ly` at 3395.2 and 3548.8 s. The 7 two-token spellings the scorer lists (`re weighed`, `a round`, `in variably`, `in tangible`) are the recognizer's own and appear identically without the idle close | `word-lag.json`, replays below |

So lag, the word rule and word latency pass; "no word split into fragments"
does not, by 4 of about 10,900 words. Filed as #279.

## The offline replays that attribute the splits

`replay-3600.sbatch` ran #274's `held-274/replay.py` on the whole
`mix_2spk_3600s.wav` at core `b9fb8b9` (engine as in `c3244ca`), once with
the committed idle close and once without it (Slurm 17672 `idle13`, 17671
`base`; `replay-*.log`, `replay-3600-*-summary.json`):

| arm | words | published over 3 s late | fragments |
| --- | --- | --- | --- |
| base (no idle close) | 10,917 | 425 | none |
| idle13 (`cux`) | 10,921 | 5 | `ing`, `ple`, `ly`, `ly` (1268.48, 1783.68, 3395.2, 3548.8 s) |

Both arms also publish two words at the end of stream that were spoken at
198 s and 529 s, and live 14 words arrived at 3601.6 s (11 under `unknown`);
that end-of-stream flush predates #274 (#261's last bucket had 9 `unknown`).

## The scorer

`word_lag.py` aligns each clip turn's LibriSpeech forced-alignment words with
the published words of each label from the turn's start to 20 s after its
end (or the same speaker's next turn), keeps the best label, ignores a lone
matched word shorter than four letters, and reports lags, two-token spellings
and turns whose last word never matched. It was checked on #274's offline
replays of the 120 s clip first (`scorer-validation.txt`): base 16 of 18
turn-final words unmatched (held past the next turn), idle13 7 (all
misrecognitions), max lag 2.92 s.

Window 09:52:12Z–11:13:17Z (81 min 5 s, about $0.92), shared with #277's
drills; closed ingress first, capacity 0/0, probe closed: pass.
