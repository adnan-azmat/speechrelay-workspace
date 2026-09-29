"""#265: each worker's own partial latency around the 5-minute ship runs.

  python ship_bumps.py samples.txt

Ship timers fired at 19:53:27Z and every 5 minutes after (systemctl
list-timers in sampler-start.txt). Only samples while both workers carried a
soak session count (19:54:30-20:13:30Z). For each ship run: the max w0/w1
partial latency and max CPU outside both workers ("o", cores) within 20 s
after it, against the medians away from ship runs. #261 on `cuq` saw w0 at
1.5-2.4 s at every ship run with o at 0.4-1.0 cores (soak-261/ship-alignment.txt).
"""
import re
import statistics
import sys
from datetime import datetime, timezone

first = datetime(2026, 9, 28, 19, 53, 27, tzinfo=timezone.utc).timestamp()
lo = datetime(2026, 9, 28, 19, 54, 30, tzinfo=timezone.utc).timestamp()
hi = datetime(2026, 9, 28, 20, 13, 30, tzinfo=timezone.utc).timestamp()
ships = [first + 300 * k for k in range(1, 5)]
rows = []
for line in open(sys.argv[1]):
    t = int(line.split()[0])
    w0, w1 = (re.search(rf"{k}=(\d+)/", line) for k in ("w0", "w1"))
    o = float(re.search(r" o=([\d.]+)", line).group(1))
    if w0 and w1 and lo <= t <= hi:
        rows.append((t, int(w0.group(1)), int(w1.group(1)), o))
near = lambda t: any(0 <= t - s <= 20 for s in ships)
away = [r for r in rows if not near(r[0])]
print(f"samples {len(rows)}; away from ship runs: w0 median {statistics.median(r[1] for r in away)} ms, "
      f"max {max(r[1] for r in away)}; w1 median {statistics.median(r[2] for r in away)} ms, "
      f"max {max(r[2] for r in away)}; o max {max(r[3] for r in away):.2f}")
print("ship run  | w0 max ms | w1 max ms | other cores max")
for s in ships:
    win = [r for r in rows if 0 <= r[0] - s <= 20]
    stamp = datetime.fromtimestamp(s, timezone.utc).strftime("%H:%M:%SZ")
    print(f"{stamp} | {max(r[1] for r in win):9} | {max(r[2] for r in win):9} | {max(r[3] for r in win):.2f}")
