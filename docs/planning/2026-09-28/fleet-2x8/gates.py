"""#259: the REVIEW-3 client-side gates per session for a soak_concurrent JSON:
lag slope after 30 s (<= 0.001 s/s) and final-minute median <= first-minute
median (after warm-up) + 0.25 s. Samples at or after the real audio end are
excluded, as in REVIEW-3."""
import json
import sys

import numpy as np

d = json.load(open(sys.argv[1]))
end = d["wav_duration_s"]
out = {}
for s in sorted({x["session_index"] for x in d["raw_samples"]}):
    xs = np.array([[x["audio_end_s"], x["latency_s"]] for x in d["raw_samples"] if x["session_index"] == s and 30 <= x["audio_end_s"] < end])
    slope = float(np.polyfit(xs[:, 0], xs[:, 1], 1)[0])
    first = float(np.median(xs[xs[:, 0] < 90, 1]))
    last = float(np.median(xs[xs[:, 0] >= end - 60, 1]))
    out[s] = {"slope_s_per_s": round(slope, 5), "slope_pass": slope <= 0.001,
              "first_minute_median_s": round(first, 3), "final_minute_median_s": round(last, 3),
              "final_pass": last <= first + 0.25, "samples": len(xs)}
print(json.dumps(out, indent=1))
