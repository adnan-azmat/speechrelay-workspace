"""#259: pointwise-as-linear vs the served ASR on the 24 held-out windows
(Slurm 16239-16241; both arms in each job, order alternated by shard). The
metrics follow ../n3-efficiency/summarize.py; the timing ratio is taken per
job so each pair shares a node. Writes pointwise-summary.json."""
import json
from pathlib import Path

import numpy as np

ROOT = Path("/home3/adnan/exp/asr-efficiency-20260928")
JOBS = (16239, 16240, 16241)
ARMS = {"control": "asr-control-n3-base-f192-u200", "pointwise": "asr-pointwise-n3-base-f192-u200"}
runs = {arm: {job: json.loads(next(ROOT.glob(f"n3-{name}-c16-*-{job}.json")).read_text()) for job in JOBS} for arm, name in ARMS.items()}
for arm in runs:
    for job, r in runs[arm].items():
        assert r["status"] == "passed", (arm, job)
rows = {arm: {x["id"]: x for r in runs[arm].values() for x in r["rows"]} for arm in runs}
assert all(len(v) == 24 for v in rows.values())
words = lambda x: [h["words"] for h in x["hypotheses"]]


def metrics(R):
    audio = sum(x["audio_seconds"] for x in R.values())
    delays = np.concatenate([x["matched_word_delay_s"] for x in R.values()])
    der = [sum(x["der"][m] for x in R.values()) for m in ("miss", "false_alarm", "confusion", "reference")]
    return {
        "asr_encoder_s_per_audio_s": round(sum(x["asr_encoder_wall_s"] for x in R.values()) / audio, 4),
        "n3_s_per_audio_s": round(sum(x["diar_wall_s"] for x in R.values()) / audio, 4),
        "pipeline_rtf": round(sum(x["wall_s"] for x in R.values()) / audio, 4),
        "cpu_s_per_audio_s": round(sum(x["cpu_s"] for x in R.values()) / audio, 3),
        **{m + "WER_percent": round(100 * sum(x["metrics"][m + "_errors"] for x in R.values()) / sum(x["metrics"][m + "_length"] for x in R.values()), 2) for m in ("cp", "tcp")},
        "der_proxy_percent": round(100 * sum(der[:3]) / der[3], 2),
        "word_delay_p50_p95_s": [round(float(np.percentile(delays, q)), 2) for q in (50, 95)],
    }


out = {arm: metrics(rows[arm]) for arm in rows}
ids = sorted(rows["control"])
out["windows_same_words"] = f"{sum(words(rows['pointwise'][i]) == words(rows['control'][i]) for i in ids)}/24"
# Paired window bootstrap of the tcpWER difference (pointwise - control), pp.
err = {a: np.array([rows[a][i]["metrics"]["tcp_errors"] for i in ids], float) for a in rows}
length = np.array([rows["control"][i]["metrics"]["tcp_length"] for i in ids], float)
rng = np.random.default_rng(0)
draws = []
for _ in range(10000):
    s = rng.integers(0, len(ids), len(ids))
    draws.append(100 * (err["pointwise"][s].sum() - err["control"][s].sum()) / length[s].sum())
out["tcpWER_diff_pp"] = round(100 * (err["pointwise"].sum() - err["control"].sum()) / length.sum(), 3)
out["tcpWER_diff_pp_95ci"] = [round(float(np.percentile(draws, q)), 3) for q in (2.5, 97.5)]
out["per_job_encoder_ratio"] = {}
for job in JOBS:
    enc = {a: sum(x["asr_encoder_wall_s"] for x in runs[a][job]["rows"]) for a in runs}
    rtf = {a: sum(x["wall_s"] for x in runs[a][job]["rows"]) for a in runs}
    out["per_job_encoder_ratio"][job] = {"cpu": runs["control"][job]["cpu_model"], "encoder": round(enc["pointwise"] / enc["control"], 4), "pipeline": round(rtf["pointwise"] / rtf["control"], 4)}
Path(__file__).with_name("pointwise-summary.json").write_text(json.dumps(out, indent=1) + "\n")
print(json.dumps(out, indent=1))
