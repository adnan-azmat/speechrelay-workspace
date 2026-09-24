"""#234: did a mid-word Finish lose words that ended before the cut?

The fake microphone plays the file from the Start click, and audio played
before the socket opens is never sent, so the cut in file time is
(first frame sent - click) + audio sent. Every offline word (padded full
decode, run-13970) that ends before the cut should be in the live finals.
"""
import difflib, json, sys
from pathlib import Path
off = json.load(open("run-13970/results.json"))["offline"]
out = {}
for p in sorted(Path("live/runs-234").glob("*.json")):
    run = json.loads(p.read_text()); clip = run["name"].rsplit("-", 1)[0]
    frames = [(t, n) for t, n in run["trace"]["sent"] if isinstance(n, int)]
    sent_s = sum(n for _, n in frames) / 32000
    cut = (frames[0][0] - run["clicked"]) / 1000 + sent_s
    finals, done = {}, None
    for at, text in run["trace"]["received"]:
        e = json.loads(text)
        if e.get("type") == "transcript.final": finals.setdefault(e["speaker"], []).extend(e["text"].split())
        if e.get("type") == "session.completed": done = (at, e.get("reason"))
    end = next(at for at, n in run["trace"]["sent"] if n == '{"type":"stream.end"}')
    lost, tail, straddle = [], [], None
    for s in off[clip]["variants"]["full"]["padded"]:
        words = [w for w in s["words"] if w["start"] < cut]
        mine = finals.get(f"speaker_{s['slot']}", [])
        m = difflib.SequenceMatcher(a=[w["w"] for w in words], b=mine, autojunk=False)
        hit = {i for b in m.get_matching_blocks() for i in range(b.a, b.a + b.size)}
        for i, w in enumerate(words):
            if w["end"] > cut: straddle = f"{w['w']} {w['start']}-{w['end']}"; continue
            if w["end"] >= cut - 10:
                tail.append(w["w"])
                if i not in hit: lost.append(f"{w['w']}@{w['end']}")
    out[run["name"]] = {"cut_s": round(cut, 2), "audio_sent_s": round(sent_s, 2), "word_at_cut": straddle,
        "tail_words_before_cut": len(tail), "lost_before_cut": lost,
        "live_last_words": {k: " ".join(v[-8:]) for k, v in finals.items()},
        "finish_to_complete_s": round((done[0] - end) / 1000, 3) if done else None,
        "completed_reason": done[1] if done else None, "page_complete": "Session complete" in (run["shown"]["main"] or ""),
        "console_errors": run["errors"]}
json.dump(out, sys.stdout, indent=1)
