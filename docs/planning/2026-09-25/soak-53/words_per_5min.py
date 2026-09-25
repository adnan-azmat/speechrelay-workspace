"""Words per 5 minutes of a live soak, per output label and per reference speaker (#245, #53).

    python words_per_5min.py <soak.json> <clip-sidecar.json>

#53 copy: the #245 rule, unchanged, applied to every session that carried
audio (a deliberately refused extra socket has no partials and is listed, not
scored). The run passes only with at least four scored sessions (#53's bar),
every one of them passing.

Partials are placed at their `audio_end_s` (session time; engine word
timestamps are row-relative). A reference speaker is credited only where the
sidecar has exactly one speaker talking. Pass (decided before the run): from
minute 25 to the end, every 5-minute bucket gives each reference speaker at
least half of that speaker's mean per bucket over minutes 0-25. The old
selector gave the second speaker about a tenth from minute 25 to 50.
"""

from __future__ import annotations

import json
import sys
from collections import Counter, defaultdict


def score(session: dict, turns: list) -> dict:
    by_label: dict[int, Counter] = defaultdict(Counter)
    by_ref: dict[int, Counter] = defaultdict(Counter)
    for speaker, words, t in session["partials"]:
        bucket = int(t // 300)
        by_label[bucket][speaker] += words
        active = {x["speaker_index"] for x in turns if x["start_s"] <= t < x["end_s"]}
        if len(active) == 1:
            by_ref[bucket][active.pop()] += words
    refs = sorted({x["speaker_index"] for x in turns})
    last = max(by_label)
    rows = [
        {"minutes": f"{5 * b}-{5 * b + 5}", "labels": dict(sorted(by_label[b].items())),
         "reference": {r: by_ref[b][r] for r in refs}}
        for b in range(last + 1)
    ]
    baseline = {r: sum(by_ref[b][r] for b in range(5)) / 5 for r in refs}
    failing = [
        (row["minutes"], r)
        for b, row in enumerate(rows)
        if b >= 5 and b < last  # the last bucket may be partial
        for r in refs
        if row["reference"][r] < 0.5 * baseline[r]
    ]
    return {
        "session_index": session["session_index"],
        "completed": session["completed"],
        "audio_s": max(t for _, _, t in session["partials"]),
        "baseline_words_per_5min_0_25": baseline,
        "buckets": rows,
        "failing_buckets": failing,
        "pass": session["completed"] and not failing,
    }


def main() -> None:
    report = json.load(open(sys.argv[1]))
    turns = json.load(open(sys.argv[2]))["turns"]
    results = report["session_results"]
    sessions = [score(s, turns) for s in results if s.get("partials")]
    print(json.dumps({
        "scored_sessions": len(sessions),
        "unscored": [s["session_index"] for s in results if not s.get("partials")],
        "pass": len(sessions) >= 4 and all(s["pass"] for s in sessions),
        "per_session": sessions,
    }, indent=1))


if __name__ == "__main__":
    main()
