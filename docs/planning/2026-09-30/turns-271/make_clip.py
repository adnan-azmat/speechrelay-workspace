"""#271/#272 live clip with known word onsets.

Cuts runs of one speaker's words out of the 120 s two-speaker mix
(long_session_245/clip/mix_2spk_120s.wav) where no word of the other speaker
is within 0.1 s, at word boundaries from the LibriSpeech forced alignments,
and joins them in their original order with 2 s of silence between and 5 s
before the first (the page drops audio sent before its socket opens). Each
run starts after silence, so its first word's onset in the clip is exact.

    python make_clip.py <out.wav>     (writes <out>.json)
"""
import ast
import json
import sys

import numpy as np
import soundfile as sf

CLIP = "/home3/adnan/data/TS_ASR/long_session_245/clip/mix_2spk_120s"
ALIGN = "/home3/adnan/data/LibriSpeech/test-clean/{0}/{1}/{0}-{1}.alignments.txt"
SR, MARGIN, PAD, GAP, LEAD = 16000, 0.1, 0.05, 2.0, 5.0

mix, sr = sf.read(CLIP + ".wav", dtype="float32")
assert sr == SR
meta = json.load(open(CLIP + ".json"))
align = {}
for turn in meta["turns"]:
    speaker, chapter, _ = turn["source"].split("/")
    path = ALIGN.format(speaker, chapter)
    for line in open(path):
        utt, tokens, ends = line.strip().split("$")
        align[utt] = (ast.literal_eval(tokens), ast.literal_eval(ends))

words = []  # (speaker, start, end, word) in mix time
for turn in meta["turns"]:
    utt = turn["source"].split("/")[-1].removesuffix(".flac")
    tokens, ends = align[utt]
    prev = 0.0
    for token, end in zip(tokens, ends):
        if token != "?":
            words.append((turn["speaker_index"], turn["start_s"] + prev, turn["start_s"] + end, token))
        prev = end
words.sort(key=lambda w: w[1])


def solo(w):
    return not any(o[0] != w[0] and o[1] < w[2] + MARGIN and o[2] > w[1] - MARGIN for o in words)


runs, run = [], []
for w in words:
    if solo(w) and (not run or run[-1][0] == w[0]):
        run.append(w)
        continue
    if len(run) >= 3 and run[-1][2] - run[0][1] >= 1.2:
        runs.append(run)
    run = [w] if solo(w) else []
if len(run) >= 3:
    runs.append(run)

parts, out, at = [np.zeros(int(LEAD * SR), np.float32)], [], LEAD
for run in runs:
    a, b = run[0][1] - PAD, run[-1][2] + PAD
    piece = mix[int(round(a * SR)) : int(round(b * SR))]
    out.append({"speaker": f"S{run[0][0]}", "onset_s": round(at + PAD, 3), "text": " ".join(w[3] for w in run).lower()})
    parts += [piece, np.zeros(int(GAP * SR), np.float32)]
    at += len(piece) / SR + GAP
clip = np.concatenate(parts)
sf.write(sys.argv[1], clip, SR, subtype="PCM_16")
json.dump({"seconds": round(len(clip) / SR, 3), "runs": out}, open(sys.argv[1][:-4] + ".json", "w"), indent=1)
print(round(len(clip) / SR, 1), "s,", len(out), "runs")
