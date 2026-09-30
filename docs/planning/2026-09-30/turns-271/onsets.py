"""Measure stored turns' speech_start_s against the clip's known word onsets.

The recording is the clip streamed from session time 0; its exact offset is
found by cross-correlating the first 20 s of both. For each stored turn with a
span, the reference is the onset of the earliest clip run that shares at least
two distinct words of five or more letters with the turn: where the turn's own speech begins. A
held-back word or two from an earlier run cannot select that run.

    python onsets.py <recorded.wav> <clip.wav> <clip.json> <stored.jsonl>
"""
import json
import sys

import numpy as np
import soundfile as sf

rec, sr = sf.read(sys.argv[1], dtype="float32")
clip, _ = sf.read(sys.argv[2], dtype="float32")
n = 20 * sr
a, b = rec[:n], clip[:n]
corr = np.fft.irfft(np.fft.rfft(a, 2 * n) * np.conj(np.fft.rfft(b, 2 * n)))
lag = int(np.argmax(corr))
lag = lag - 2 * n if lag > n else lag
offset = lag / sr
print(json.dumps({"offset_s": round(offset, 4)}))
runs = json.load(open(sys.argv[3]))["runs"]
onsets = [r["onset_s"] + offset for r in runs]
for line in open(sys.argv[4]):
    t = json.loads(line)
    if t["type"] != "transcript.turn" or "speech_start_s" not in t:
        continue
    long = lambda text: {w for w in text.split() if len(w) >= 5}  # noqa: E731
    shared = [i for i, r in enumerate(runs) if len(long(t["text"]) & long(r["text"])) >= 2]
    if not shared:
        print(json.dumps({"turn": t["text"][:40], "speech_start_s": t["speech_start_s"], "reference": None}))
        continue
    run = runs[shared[0]]
    ref = onsets[shared[0]]
    err = t["speech_start_s"] - ref
    print(json.dumps({"turn": t["text"][:40], "speech_start_s": t["speech_start_s"], "run_onset_s": round(ref, 3),
                      "run": run["text"][:30], "error_s": round(err, 3), "within_0_3": abs(err) <= 0.3}))
