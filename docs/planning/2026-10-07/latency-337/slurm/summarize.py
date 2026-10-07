"""Summarize #337 latency arms: one row per (cores, arm) over every shard found.

Usage: python summarize.py <job-id> [<job-id> ...]  (reads ../slurm-results/arms-*-<job>.json)
"""

import json
import sys
from collections import defaultdict
from pathlib import Path

import numpy as np

RESULTS = Path(__file__).resolve().parent.parent / "slurm-results"
groups = defaultdict(lambda: dict(rows=[], nodes=set(), failed=[]))
for job in sys.argv[1:]:
    for path in RESULTS.glob(f"arms-*-{job}.json"):
        report = json.loads(path.read_text())
        for arm in report["arms"]:
            g = groups[(report["cores"], arm["name"])]
            g["rows"].extend(arm["rows"])
            g["nodes"].add(report["cpu_model"].replace("Intel(R) Xeon(R) ", "").split(" CPU")[0])
            if arm.get("status") != "passed":
                g["failed"].append(f"{job}: {arm.get('error_type')} {arm.get('error', '')[:120]}")

summary = []
print("| cores | arm | windows | tcpWER | cpWER | DER proxy | compute s/s mean (max) | N3 / ASR enc s/s | queue lag p99 / max | windows falling behind | word delay p50 / p95 | CPUs |")
print("|---|---|---|---|---|---|---|---|---|---|---|---|")
for (cores, name), g in sorted(groups.items(), key=lambda kv: (kv[0][0], list(groups).index(kv[0]))):
    rows = g["rows"]
    if not rows:
        print(f"| {cores} | {name} | 0 | failed: {'; '.join(g['failed'])} |")
        continue
    m = lambda key: sum(r["metrics"][key] for r in rows)
    tcp = m("tcp_errors") / m("tcp_length")
    cp = m("cp_errors") / m("cp_length")
    der = sum(r["der"]["miss"] + r["der"]["false_alarm"] + r["der"]["confusion"] for r in rows) / sum(
        r["der"]["reference"] for r in rows
    )
    rtf = np.array([r["rtf"] for r in rows])
    n3 = np.mean([r["n3_rtf"] for r in rows])
    asr = np.mean([r["asr_encoder_rtf"] for r in rows])
    p99 = np.percentile([r["lag"]["p99"] for r in rows], 50)
    lmax = max(r["lag"]["max"] for r in rows)
    # A window falls behind when its lag keeps rising after warm-up.
    behind = sum((r["lag"]["slope_after_30s"] or 0) > 0.02 for r in rows)
    delays = np.concatenate([r["matched_word_delay_s"] for r in rows if r["matched_word_delay_s"]])
    print(
        f"| {cores} | {name} | {len(rows)} | {tcp:.2%} | {cp:.2%} | {der:.2%} | {rtf.mean():.2f} ({rtf.max():.2f}) | "
        f"{n3:.2f} / {asr:.2f} | {p99:.2f} / {lmax:.1f} s | {behind}/{len(rows)} | "
        f"{np.percentile(delays, 50):.2f} / {np.percentile(delays, 95):.2f} s | {', '.join(sorted(g['nodes']))} |"
    )
    summary.append(dict(cores=cores, arm=name, windows=len(rows), tcp_wer=tcp, cp_wer=cp, der=der,
                        rtf_mean=float(rtf.mean()), rtf_max=float(rtf.max()), n3_rtf=float(n3), asr_rtf=float(asr),
                        lag_p99_median=float(p99), lag_max=float(lmax), behind=behind,
                        word_delay_p50=float(np.percentile(delays, 50)), word_delay_p95=float(np.percentile(delays, 95)),
                        failed=g["failed"]))
(RESULTS / "summary.json").write_text(json.dumps(summary, indent=2) + "\n")
