"""Summarize the #233 website runs against the offline decodes.

    python analyze-live.py <runs-dir> <offline results.json> > live-summary.json

Lag is a partial's arrival minus the moment the page had sent that much audio,
so it excludes microphone capture and covers the network and the worker.
The tail compares each speaker's final text with the offline decode's words
that end in the last 10 s of the clip. The first ~1-3 s of each clip is played
before the session is ready and is never sent, which only shortens the start.
"""

import difflib
import json
import sys
from pathlib import Path

BYTES_PER_S = 16_000 * 2
TAIL_S = 10.0


def tail_loss(finals: dict, offline: list, clip_s: float) -> dict:
    lost, total, extra = [], 0, 0
    for speaker in offline:
        words = speaker["words"]
        mine = finals.get(f"speaker_{speaker['slot']}", [])
        matcher = difflib.SequenceMatcher(a=[w["w"] for w in words], b=mine, autojunk=False)
        blocks = matcher.get_matching_blocks()
        matched = {i for b in blocks for i in range(b.a, b.a + b.size)}
        for i, w in enumerate(words):
            if w["end"] >= clip_s - TAIL_S:
                total += 1
                if i not in matched:
                    lost.append(w["w"])
        extra += len(mine) - sum(b.size for b in blocks)
    return {"tail_words": total, "tail_lost": lost, "unmatched_live_words": extra}


def main() -> None:
    runs_dir, offline_path = Path(sys.argv[1]), sys.argv[2]
    offline = json.loads(Path(offline_path).read_text())["offline"]
    report = {}
    for path in sorted(runs_dir.glob("*.json")):
        run = json.loads(path.read_text())
        clip = run["name"].rsplit("-", 1)[0]
        sent, sent_bytes, first = [], 0, None
        for at, item in run["trace"]["sent"]:
            if isinstance(item, int):
                first = at if first is None else first
                sent_bytes += item
                sent.append((sent_bytes / BYTES_PER_S, at))
        buckets, finals, completed, held, gaps = {}, {}, None, {}, 0
        for at, text in run["trace"]["received"]:
            event = json.loads(text)
            kind = event.get("type")
            if kind == "transcript.partial":
                end = float(event["audio_end_s"])
                sent_at = next((t for s, t in sent if s >= end), sent[-1][1])
                buckets.setdefault(int(end // 10), []).append((at - sent_at) / 1000)
                if held.get(event["speaker"], 0) != event["stable_prefix_words"]:
                    gaps += 1
                held[event["speaker"]] = event["stable_prefix_words"] + len(event["appended"])
            elif kind == "transcript.final":
                finals.setdefault(event["speaker"], []).extend(event["text"].split())
            elif kind == "session.completed":
                completed = (at, event)
        lag = [
            round(sorted(v)[len(v) // 2], 3) for _, v in sorted(buckets.items())
        ]
        stream_end = next(
            at for at, item in run["trace"]["sent"] if item == '{"type":"stream.end"}'
        )
        variants = offline[clip]["variants"]["full"]
        clip_s = offline[clip]["audio_s"]
        report[run["name"]] = {
            "page_outcome": "Session complete" in (run["shown"]["main"] or ""),
            "audio_dropped_message": "dropped" in (run["shown"]["main"] or "").lower(),
            "console_errors": run["errors"],
            "audio_sent_s": round(sent_bytes / BYTES_PER_S, 3),
            # Wall time from the first frame to the last, against audio sent:
            # above 1 means the page fell behind the microphone.
            "send_wall_over_audio": round(
                (sent[-1][1] - first) / 1000 / max(sent[-1][0], 1e-9), 4
            ),
            "lag_median_per_10s": lag,
            "lag_growth_s": round(lag[-1] - lag[1], 3) if len(lag) > 2 else None,
            "partial_gaps_seen": gaps,
            "finalization_s": round((completed[0] - stream_end) / 1000, 3) if completed else None,
            "completed_reason": completed[1].get("reason") if completed else None,
            "speakers": sorted(finals),
            "vs_offline_unpadded": tail_loss(finals, variants["plain"], clip_s),
            "vs_offline_padded": tail_loss(finals, variants["padded"], clip_s),
        }
    json.dump(report, sys.stdout, indent=2)


if __name__ == "__main__":
    main()
