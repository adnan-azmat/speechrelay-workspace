"""Compare the 2 s publication hold with the candidate rule (#337), pairwise per window.

Usage: python compare_hold.py <job-id> [<job-id> ...]

The rule changes only when a word is published, so the words, their speakers
and their times must match the served hold exactly; any difference is listed.
"""

import json
import sys
from collections import defaultdict
from pathlib import Path

import numpy as np

RESULTS = Path(__file__).resolve().parent.parent / "slurm-results"
pairs = defaultdict(dict)  # (n3, asr) -> hold -> {window: row}
for job in sys.argv[1:]:
    for path in RESULTS.glob(f"arms-*-{job}.json"):
        for arm in json.loads(path.read_text())["arms"]:
            for row in arm["rows"]:
                pairs[(arm["n3"], tuple(arm["asr"]))].setdefault(arm.get("hold", "preroll"), {})[row["id"]] = row

key = lambda h: (h["speaker"], h["words"], round(h["start_time"], 3), round(h["end_time"], 3))
for (n3, asr), holds in pairs.items():
    base, cand = holds.get("preroll", {}), holds.get("active", {})
    common = sorted(set(base) & set(cand))
    same, diffs = 0, []
    for w in common:
        a = sorted(key(h) for h in base[w]["hypotheses"])
        b = sorted(key(h) for h in cand[w]["hypotheses"])
        if a == b:
            same += 1
        else:
            diffs.append((w, len(a), len(b), len(set(a) ^ set(b))))
    d = lambda rows: np.concatenate([rows[w]["matched_word_delay_s"] for w in common if rows[w]["matched_word_delay_s"]])
    unk = lambda rows: sum(rows[w]["engine_metrics"].get("heat_unknown_words", 0) for w in common)
    print(f"N3 {n3} / ASR {list(asr)}: {len(common)} windows, identical words {same}/{len(common)}")
    for w, na, nb, nx in diffs:
        print(f"   differs: {w}: {na} vs {nb} words, {nx} not in both")
    if common:
        for name, rows in (("2 s hold", base), ("new rule", cand)):
            delays = d(rows)
            m = lambda k: sum(rows[w]["metrics"][k] for w in common)
            print(
                f"   {name}: word delay p50 {np.percentile(delays, 50):.2f} s, p90 {np.percentile(delays, 90):.2f} s, "
                f"p95 {np.percentile(delays, 95):.2f} s; tcpWER {m('tcp_errors') / m('tcp_length'):.2%}; "
                f"unknown words {unk(rows):.0f}; compute {np.mean([rows[w]['rtf'] for w in common]):.2f} s/s"
            )
