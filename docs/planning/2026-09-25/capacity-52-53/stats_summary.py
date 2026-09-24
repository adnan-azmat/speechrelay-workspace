"""Host CPU busy and per-container memory from a worker's stats.log, inside a window."""
import re
import sys

path, start, end = sys.argv[1], sys.argv[2], sys.argv[3]
busy, mem = [], {}
current = None
for line in open(path):
    m = re.match(r"== (\S+) cpu_idle=([\d.]+)", line)
    if m:
        current = m.group(1)
        if start <= current <= end:
            busy.append(100 - float(m.group(2)))
        continue
    m = re.match(r"(dicon-serve-\d) cpu=\S+ mem=([\d.]+)GiB", line)
    if m and current and start <= current <= end:
        mem.setdefault(m.group(1), []).append(float(m.group(2)))
busy.sort()
print(f"samples={len(busy)} host_busy_median={busy[len(busy)//2]:.1f}% max={busy[-1]:.1f}%")
for name, values in sorted(mem.items()):
    print(f"{name} mem first={values[0]:.2f}GiB last={values[-1]:.2f}GiB max={max(values):.2f}GiB")
