"""#274 live check: when was each clip run's last word published?

The #271 clip joins runs of one speaker with 2 s of silence (make_clip.py:
0.05 s pad each side), so a run's last word ends at the next run's onset minus
2.1 s, and the last run's at the clip's end minus 2.05 s. For each run, find the
published word equal to the run's last word (see below) and report
audio_end_s minus that end. `record` streams the clip from session
time 0 over the worker WebSocket, so no offset is needed.

    python lastwords.py <clip.json> <partials.json>
"""
import json
import sys

clip = json.load(open(sys.argv[1]))
partials = json.load(open(sys.argv[2]))
runs = clip["runs"]
published = [(p["audio_end_s"], w) for p in partials for w in p["appended"]]
lags = []
for i, run in enumerate(runs):
    end = runs[i + 1]["onset_s"] - 2.1 if i + 1 < len(runs) else clip["seconds"] - 2.05
    last = run["text"].split()[-1]
    # A short last word ("a", "is") can also occur earlier in the run: take the
    # latest occurrence published within 3 s of the run's end, else the first
    # later one (a held word).
    seen = [t for t, w in published if w == last and t >= run["onset_s"]]
    timely = [t for t in seen if t <= end + 3.0]
    at = timely[-1] if timely else (next((t for t in seen if t > end + 3.0), None))
    lag = None if at is None else round(at - end, 2)
    if lag is not None:
        lags.append(lag)
    print(json.dumps({"run": i, "last_word": last, "run_end_s": round(end, 2), "published_at_s": at, "lag_s": lag}))
print(json.dumps({"runs": len(runs), "matched": len(lags), "max_lag_s": max(lags), "over_3s": sum(x > 3 for x in lags)}))
