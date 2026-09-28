"""#261: score the soak and line its stalls up with the worker VM samples.

  python analyse.py soak-3600s-2sessions.json samples.txt worker-logs/

Per session: the worker that created it (from the worker logs), the REVIEW-3
gates (lag slope after 30 s <= 0.001 s/s; final-minute median <= first-minute
median + 0.25 s), and every stall: a run of partials whose client lag exceeds
5 s. For each stall it prints the host samples (host_sampler.py, 5 s) from
30 s before its start to 10 s after its end, so a worker-side stall (the
worker's own partial latency rises) can be told from a tunnel or client one
(it does not).
"""

import glob
import json
import sys
from datetime import datetime

import numpy as np

soak_path, samples_path, logs_dir = sys.argv[1:4]
d = json.load(open(soak_path))
t0 = datetime.fromisoformat(d["started_at_utc"].replace("Z", "+00:00")).timestamp()
end = d["wav_duration_s"]

# session id -> worker, from each container's `session.created` lines.
worker_of = {}
for path in glob.glob(f"{logs_dir}/*"):
    # after_soak_vm.sh prints dicon-serve-0 first, and run-command cuts long
    # output from the front, which can take that header with it.
    current = "dicon-serve-0"
    for line in open(path, errors="replace"):
        if line.startswith("== ") or "dicon-serve-" in line and "{" not in line:
            for name in ("dicon-serve-0", "dicon-serve-1"):
                if name in line:
                    current = name
        if '"session.created"' in line and current:
            worker_of[json.loads(line[line.index("{") :])["session_id"]] = current

samples = []
for line in open(samples_path):
    parts = line.split()
    row = {"t": int(parts[0])}
    for p in parts[1:]:
        k, _, v = p.partition("=")
        row[k] = v
    samples.append(row)


def host_lines(start, stop, worker):
    key, group = ("w0", "A") if worker == "dicon-serve-0" else ("w1", "B")
    other = "B" if group == "A" else "A"
    out = []
    for r in samples:
        if start - 30 <= r["t"] <= stop + 10:
            out.append(
                f"    {datetime.utcfromtimestamp(r['t']):%H:%M:%S} {key}={r.get(key)} "
                f"{group}={r.get(group)} ({other}={r.get(other)}) o={r.get('o')} top={r.get('top', '')}"
            )
    return out


for s in d["session_results"]:
    sid = s.get("session_id")
    worker = worker_of.get(sid, "unknown")
    xs = np.array([[x["audio_end_s"], x["latency_s"], x["recv_wall_offset"]] for x in s["samples"]])
    lat = xs[:, 1]
    gate = xs[(xs[:, 0] >= 30) & (xs[:, 0] < end)]
    slope = float(np.polyfit(gate[:, 0], gate[:, 1], 1)[0])
    first = float(np.median(gate[gate[:, 0] < 90, 1]))
    last = float(np.median(gate[gate[:, 0] >= end - 60, 1]))
    print(
        f"session {s['session_index']} {sid} on {worker}: close={s['close_code']} "
        f"p50={np.percentile(lat, 50):.2f} p99={np.percentile(lat, 99):.2f} max={lat.max():.2f} "
        f"slope={slope:+.5f} ({'pass' if slope <= 0.001 else 'FAIL'}) "
        f"first/final={first:.2f}/{last:.2f} ({'pass' if last <= first + 0.25 else 'FAIL'})"
    )
    stalls, cur = [], None
    for audio_end, latency, wall in xs:
        if latency > 5:
            cur = cur or {"start": wall, "audio": audio_end, "peak": 0.0}
            cur["peak"] = max(cur["peak"], latency)
            cur["stop"] = wall
        elif cur:
            stalls.append(cur)
            cur = None
    if cur:
        stalls.append(cur)
    print(f"  stalls over 5 s: {len(stalls)}")
    for st in stalls:
        a, b = t0 + st["start"], t0 + st["stop"]
        print(
            f"  stall {datetime.utcfromtimestamp(a):%H:%M:%S}-{datetime.utcfromtimestamp(b):%H:%M:%S}Z "
            f"(audio {st['audio']:.0f} s, peak {st['peak']:.1f} s)"
        )
        print("\n".join(host_lines(a, b, worker)))
