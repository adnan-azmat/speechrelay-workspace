"""#259: the served stack at 8 cores (Slurm 16242-16245) against the same
stack at 16 cores (16239-16241 control arm), 24 windows and the eight-speaker
clip. Different jobs and thread counts, so words are expected to differ; the
question is whether 8-core quality stays within the thread-count noise
(0.78 pp tcpWER, #255). Writes eight-core-summary.json."""
import json
from pathlib import Path

import numpy as np

ROOT = Path("/home3/adnan/exp/asr-efficiency-20260928")
NAME = "asr-control-n3-base-f192-u200"
arms = {"16": (16, (16239, 16240, 16241)), "8": (8, (16243, 16244, 16245))}
rows, cpus = {}, {}
for key, (cores, jobs) in arms.items():
    runs = [json.loads(next(ROOT.glob(f"n3-{NAME}-c{cores}-w*-{job}.json")).read_text()) for job in jobs]
    assert all(r["status"] == "passed" for r in runs)
    rows[key] = {x["id"]: x for r in runs for x in r["rows"]}
    cpus[key] = sorted({r["cpu_model"] for r in runs})
    assert len(rows[key]) == 24
out = {}
for key, R in rows.items():
    audio = sum(x["audio_seconds"] for x in R.values())
    delays = np.concatenate([x["matched_word_delay_s"] for x in R.values()])
    der = [sum(x["der"][m] for x in R.values()) for m in ("miss", "false_alarm", "confusion", "reference")]
    out[f"{key}_cores"] = {
        "cpu": cpus[key],
        "pipeline_rtf": round(sum(x["wall_s"] for x in R.values()) / audio, 4),
        "worst_window_lag_p99_s": round(max(x["lag"]["p99"] for x in R.values()), 3),
        "tcpWER_percent": round(100 * sum(x["metrics"]["tcp_errors"] for x in R.values()) / sum(x["metrics"]["tcp_length"] for x in R.values()), 2),
        "der_proxy_percent": round(100 * sum(der[:3]) / der[3], 2),
        "word_delay_p50_p95_s": [round(float(np.percentile(delays, q)), 2) for q in (50, 95)],
    }
ids = sorted(rows["16"])
err = {k: np.array([rows[k][i]["metrics"]["tcp_errors"] for i in ids], float) for k in rows}
length = np.array([rows["16"][i]["metrics"]["tcp_length"] for i in ids], float)
rng = np.random.default_rng(0)
draws = [100 * (err["8"][s].sum() - err["16"][s].sum()) / length[s].sum() for s in (rng.integers(0, 24, 24) for _ in range(10000))]
out["tcpWER_diff_pp_8_minus_16"] = round(100 * (err["8"].sum() - err["16"].sum()) / length.sum(), 3)
out["tcpWER_diff_pp_95ci"] = [round(float(np.percentile(draws, q)), 3) for q in (2.5, 97.5)]
x = json.loads(next(ROOT.glob(f"n3-{NAME}-c8-eight-16242.json")).read_text())
e = x["rows"][0]
a = np.array([[t["audio_s"], t["queue_lag_s"]] for t in e["timeline"] if t["audio_s"] > 30])
out["eight_speaker_clip_8_cores"] = {"cpu": x["cpu_model"], "rtf": round(e["rtf"], 3), "lag_slope_s_per_s": round(float(np.polyfit(a[:, 0], a[:, 1], 1)[0]), 5),
                                     "lag": {k: round(v, 3) for k, v in e["lag"].items()}, "identities_recovered": e["identities"]["recovered"], "words": len(e["hypotheses"])}
Path(__file__).with_name("eight-core-summary.json").write_text(json.dumps(out, indent=1) + "\n")
print(json.dumps(out, indent=1))
