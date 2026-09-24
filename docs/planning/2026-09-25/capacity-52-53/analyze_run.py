"""Judge one #52/#53 arm against PLAN.md's pass conditions.

    python analyze_run.py <arm.json> [--after <arm-after.json>] [--sidecar <clip.json>]

Per admitted session: lag p99 and drift, where drift is the median lag over
the last 60 s of audio minus the median over audio 30-90 s (the soak client
already treats the first 30 s as warm-up). A: p99 < 3 s and drift < 0.5 s on
every session. B: exactly one session refused `overload` before any audio,
and the follow-up session admitted. C (with --sidecar): each output speaker
maps to the same reference speaker in the first and last 10 minutes, judged
from partials' words placed at their `audio_end_s` inside single-speaker
reference turns.
"""

from __future__ import annotations

import argparse
import json
from collections import Counter, defaultdict

import numpy as np


def lag_stats(samples: list[dict]) -> dict:
    lags = np.array([s["latency_s"] for s in samples])
    t = np.array([s["audio_end_s"] for s in samples])
    end = t.max()
    first = lags[(t >= 30) & (t < 90)]
    last = lags[t >= end - 60]
    return {
        "samples": len(lags),
        "audio_s": round(float(end), 1),
        "p50_s": round(float(np.percentile(lags, 50)), 3),
        "p99_s": round(float(np.percentile(lags, 99)), 3),
        "drift_s": round(float(np.median(last) - np.median(first)), 3),
    }


def speaker_map(partials: list, turns: list[dict], lo: float, hi: float) -> dict:
    counts: dict[str, Counter] = defaultdict(Counter)
    for speaker, words, t in partials:
        if not (lo <= t < hi) or words == 0:
            continue
        active = {x["speaker_index"] for x in turns if x["start_s"] <= t < x["end_s"]}
        if len(active) == 1:
            counts[speaker][active.pop()] += words
    return {
        speaker: {
            "ref": c.most_common(1)[0][0],
            "purity": round(c.most_common(1)[0][1] / sum(c.values()), 3),
            "words": sum(c.values()),
        }
        for speaker, c in sorted(counts.items())
    }


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("arm")
    parser.add_argument("--after")
    parser.add_argument("--sidecar")
    args = parser.parse_args()
    report = json.load(open(args.arm))
    turns = json.load(open(args.sidecar))["turns"] if args.sidecar else None

    sessions, refused = [], []
    for r in report["session_results"]:
        if r["refusal_code"] is not None or not r["samples"]:
            refused.append({k: r[k] for k in ("session_index", "refusal_code", "refusal_retryable", "close_code", "failure")})
            continue
        row = {"session": r["session_index"], "completed": r["completed"], "gaps": r["gaps"], **lag_stats(r["samples"])}
        row["pass_A"] = row["p99_s"] < 3 and row["drift_s"] < 0.5 and r["completed"]
        if turns is not None and r.get("partials"):
            end = row["audio_s"]
            first = speaker_map(r["partials"], turns, 0, 600)
            last = speaker_map(r["partials"], turns, end - 600, end + 1)
            row["speakers_first_10min"], row["speakers_last_10min"] = first, last
            row["pass_C_identity"] = all(
                first.get(s, {}).get("ref") == last.get(s, {}).get("ref") for s in set(first) | set(last)
            )
        sessions.append(row)

    out = {
        "started_at_utc": report["started_at_utc"],
        "wav_duration_s": report["wav_duration_s"],
        "admitted": len(sessions),
        "sessions": sessions,
        "refused": refused,
        "pass_A": len(sessions) == 4 and all(s["pass_A"] for s in sessions),
        "pass_B_refusal": len(refused) == 1 and refused[0]["refusal_code"] == "overload",
    }
    if args.after:
        after = json.load(open(args.after))["session_results"][0]
        out["after"] = {"admitted": after["refusal_code"] is None and bool(after["samples"]), "refusal_code": after["refusal_code"]}
    print(json.dumps(out, indent=1))


if __name__ == "__main__":
    main()
