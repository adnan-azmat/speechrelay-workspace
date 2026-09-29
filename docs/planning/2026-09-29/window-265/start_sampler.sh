#!/bin/bash
# Installs host_sampler.py on the worker VM and starts it detached for 4500 s (#261).
set -e; mkdir -p /var/tmp/sr265
cat > /var/tmp/sr265/sampler.py <<'PYEOF'
#!/usr/bin/env python3
"""Sample a worker VM every few seconds during a soak (#261).

Runs on the worker VM as root (started through `az vmss run-command`), standard
library only. One line per interval:

  epoch w0=<pl_ms>/<batches>/<batch_ms>/<active> w1=... A=<busy>/<irq>/<steal>
  B=... c0=<cores> c1=<cores> o=<cores> top=<name>:<cpu_s>@<cpu>,...

- w0/w1: worker on port 8000/8001. pl_ms is the mean server-side partial
  latency over the interval (the worker's own view: a tunnel or client stall
  does not move it); batches and batch_ms are the scheduler batches run and
  their mean duration; active is the active-session gauge.
- A/B: CPUs 0-7 and 8-15 (the two workers' cpusets), percent of the interval
  busy (user+system), in interrupts, and stolen by the hypervisor.
- c0/c1: CPU used by each worker container, in cores; o: everything else on
  the host, in cores.
- top: the three busiest processes outside both worker containers, CPU
  seconds in the interval and the CPU each last ran on.

The fleet credential is read from its file and never printed.
"""

import os
import sys
import time
import urllib.request

INTERVAL = 5.0
WORKERS = {"w0": ("dicon-serve-0", 8000), "w1": ("dicon-serve-1", 8001)}
WANT = (
    "dicon_partial_latency_seconds_sum",
    "dicon_partial_latency_seconds_count",
    "dicon_scheduler_batch_seconds_sum",
    "dicon_scheduler_batch_seconds_count",
    "dicon_active_sessions",
)
TICK = os.sysconf("SC_CLK_TCK")


def credential():
    with open("/etc/dicon/credential") as f:
        return f.readline().strip()


def metrics(port, auth):
    req = urllib.request.Request(f"http://127.0.0.1:{port}/metrics", headers={"Authorization": auth})
    try:
        with urllib.request.urlopen(req, timeout=3) as r:
            text = r.read().decode()
    except Exception:
        return None
    out = {}
    for line in text.splitlines():
        name, _, value = line.partition(" ")
        if name in WANT:
            out[name] = float(value)
    return out


def cg_usage(cid):
    try:
        with open(f"/sys/fs/cgroup/system.slice/docker-{cid}.scope/cpu.stat") as f:
            for line in f:
                if line.startswith("usage_usec"):
                    return int(line.split()[1]) / 1e6
    except OSError:
        pass
    return 0.0


def cpu_times():
    cpus = {}
    with open("/proc/stat") as f:
        for line in f:
            if line.startswith("cpu") and line[3].isdigit():
                p = line.split()
                v = [int(x) for x in p[1:9]]
                cpus[int(p[0][3:])] = v  # user nice system idle iowait irq softirq steal
    return cpus


def procs(worker_ids):
    out = {}
    for pid in os.listdir("/proc"):
        if not pid.isdigit():
            continue
        try:
            with open(f"/proc/{pid}/cgroup") as f:
                cg = f.read()
            if any(cid in cg for cid in worker_ids):
                continue
            with open(f"/proc/{pid}/stat") as f:
                s = f.read()
        except OSError:
            continue
        name = s[s.index("(") + 1 : s.rindex(")")]
        rest = s[s.rindex(")") + 2 :].split()
        out[int(pid)] = (name, (int(rest[11]) + int(rest[12])) / TICK, rest[36])
    return out


def group(prev, cur, cpus):
    d = [sum(cur[c][i] - prev[c][i] for c in cpus) for i in range(8)]
    total = sum(d) or 1
    busy = d[0] + d[1] + d[2]
    return f"{100 * busy / total:.0f}/{100 * (d[5] + d[6]) / total:.1f}/{100 * d[7] / total:.1f}"


def main():
    # argv: duration in seconds, then the two worker container ids
    # (`docker inspect --format '{{.Id}}' dicon-serve-0 dicon-serve-1`).
    duration = float(sys.argv[1])
    auth = credential()
    ids = dict(zip(WORKERS, sys.argv[2:4]))
    end = time.time() + duration
    prev_m = {k: metrics(p, auth) for k, (_, p) in WORKERS.items()}
    prev_cpu, prev_cg, prev_p = cpu_times(), {k: cg_usage(v) for k, v in ids.items()}, procs(ids.values())
    prev_t = time.monotonic()
    while time.time() < end:
        time.sleep(INTERVAL - (time.monotonic() - prev_t) % INTERVAL)
        now = time.monotonic()
        dt = now - prev_t
        cur_m = {k: metrics(p, auth) for k, (_, p) in WORKERS.items()}
        cur_cpu, cur_cg, cur_p = cpu_times(), {k: cg_usage(v) for k, v in ids.items()}, procs(ids.values())
        parts = [str(int(time.time()))]
        for k in WORKERS:
            a, b = prev_m.get(k), cur_m.get(k)
            if not a or not b:
                parts.append(f"{k}=na")
                continue
            # A histogram appears only after its first observation.
            def d(name):
                return b.get(name, 0.0) - a.get(name, 0.0)

            n = d("dicon_partial_latency_seconds_count")
            pl = d("dicon_partial_latency_seconds_sum") / n if n else 0
            nb = d("dicon_scheduler_batch_seconds_count")
            bs = d("dicon_scheduler_batch_seconds_sum") / nb if nb else 0
            parts.append(f"{k}={1000 * pl:.0f}/{nb:.0f}/{1000 * bs:.0f}/{b.get('dicon_active_sessions', 0):.0f}")
        parts.append("A=" + group(prev_cpu, cur_cpu, range(0, 8)))
        parts.append("B=" + group(prev_cpu, cur_cpu, range(8, 16)))
        all_busy = sum(
            sum(cur_cpu[c][i] - prev_cpu[c][i] for i in (0, 1, 2, 5, 6)) for c in cur_cpu
        ) / TICK
        worker_cpu = 0.0
        for i, k in enumerate(ids):
            used = cur_cg[k] - prev_cg.get(k, cur_cg[k])
            worker_cpu += used
            parts.append(f"c{i}={used / dt:.2f}")
        parts.append(f"o={max(0.0, all_busy - worker_cpu) / dt:.2f}")
        top = sorted(
            ((t - prev_p[pid][1], name, cpu) for pid, (name, t, cpu) in cur_p.items() if pid in prev_p),
            reverse=True,
        )[:3]
        parts.append("top=" + ",".join(f"{n}:{d:.2f}@{c}" for d, n, c in top if d >= 0.05))
        print(" ".join(parts), flush=True)
        prev_m, prev_cpu, prev_cg, prev_p, prev_t = cur_m, cur_cpu, cur_cg, cur_p, now


if __name__ == "__main__":
    main()
PYEOF
command -v python3
ids=$(docker inspect --format '{{.Id}}' dicon-serve-0 dicon-serve-1 | tr '\n' ' ')
nohup setsid python3 /var/tmp/sr265/sampler.py 2400 $ids > /var/tmp/sr265/samples.txt 2> /var/tmp/sr265/err.txt < /dev/null &
sleep 12
echo "started; lines: $(wc -l < /var/tmp/sr265/samples.txt)"; head -2 /var/tmp/sr265/samples.txt; head -5 /var/tmp/sr265/err.txt
systemctl list-timers --all --no-pager | grep dicon
