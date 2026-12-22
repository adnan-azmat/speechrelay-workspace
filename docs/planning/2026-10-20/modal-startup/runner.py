"""Invoke private deployed methods and save every observation immediately."""

import argparse
import json
import subprocess
import time
from datetime import datetime, timezone
from pathlib import Path

import modal

parser = argparse.ArgumentParser()
parser.add_argument("--snapshot", action="store_true")
parser.add_argument("--arm", default="L4")
parser.add_argument("--cold-repeats", type=int, default=3)
parser.add_argument("--seconds", type=int, default=120)
parser.add_argument("--sessions", type=int, default=1)
parser.add_argument("--no-stream", action="store_true")
parser.add_argument("--force-cold", action="store_true", help="stop only this experiment's idle workers before each trial")
args = parser.parse_args()
path = Path(__file__).parent / f"results-{args.arm}-{'snapshot' if args.snapshot else 'dense'}-{int(time.time())}.json"
report = {"arm": args.arm, "started_utc": datetime.now(timezone.utc).isoformat(),
          "calls": [], "status": "running"}


def save():
    path.write_text(json.dumps(report, indent=2) + "\n")


try:
    suffix = {"L4": "-gpu", "L4Snapshot": "-gpu-snapshot"}.get(args.arm, "")
    app_name = "speechrelay-startup-20261020-" + ("snapshot" if args.snapshot else "dense")
    worker = modal.Cls.from_name(app_name, args.arm)()
    for i in range(args.cold_repeats):
        if args.force_cold:
            # Run arms sequentially: this must never interrupt a streaming trial.
            containers = json.loads(subprocess.check_output(["modal", "container", "list", "--json"], text=True))
            stopped = 0
            stopped_ids = set()
            for container in containers:
                if container.get("App Name") == app_name:
                    subprocess.run(["modal", "container", "stop", container["Container ID"]], check=True, timeout=60)
                    stopped_ids.add(container["Container ID"])
                    stopped += 1
            deadline = time.monotonic() + 60
            while stopped_ids:
                current = json.loads(subprocess.check_output(["modal", "container", "list", "--json"], text=True))
                if not stopped_ids.intersection(c["Container ID"] for c in current):
                    break
                if time.monotonic() >= deadline:
                    raise TimeoutError("experiment worker did not stop")
                time.sleep(1)
            report["calls"].append({"kind": "stop_idle_workers", "round": i, "count": stopped})
            save()
        before_utc = time.time()
        before = time.perf_counter()
        result = worker.ready.remote()
        report["calls"].append({"kind": "ready_after_idle", "round": i, "client_start_utc_s": before_utc, "client_end_utc_s": time.time(),
                                "client_wall_s": time.perf_counter() - before, "result": result})
        save()
        print(args.arm, "cold candidate", i, round(report["calls"][-1]["client_wall_s"], 3), flush=True)
        before = time.perf_counter()
        result = worker.ready.remote()
        report["calls"].append({"kind": "ready_warm", "round": i,
                                "client_wall_s": time.perf_counter() - before, "result": result})
        save()
        if i == args.cold_repeats - 1 and not args.no_stream:
            before = time.perf_counter()
            result = worker.stream.remote(seconds=args.seconds, sessions=args.sessions, paced=True)
            report["calls"].append({"kind": "stream", "client_wall_s": time.perf_counter() - before,
                                    "result": result})
            save()
            print(args.arm, "stream completed", json.dumps({k: v for k, v in result["stream"].items() if k != "timeline"}), flush=True)
        if i < args.cold_repeats - 1 and not args.force_cold:
            time.sleep(12)
    report["status"] = "passed"
except BaseException as exc:
    report["status"] = "failed"
    report["failure_type"] = type(exc).__name__
    raise
finally:
    save()
    print("Evidence:", path, flush=True)
