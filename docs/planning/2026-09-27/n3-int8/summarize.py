"""#255 summary: N3 int8 against fp32 under HEAT4 (jobs 15934-15941), with
fp32 at 8 cores cross-checked against session 18's 15895-15897."""
import json
from pathlib import Path

import numpy as np

E = Path("/home3/adnan/exp/n3-int8-20260927")
OLD = Path("/home3/adnan/exp/heat4-int8-artifact-20260927")
reports = [json.loads(p.read_text()) for p in sorted(E.glob("n3-*.json")) if "w0-1-" not in p.name]
assert all(r["status"] == "passed" for r in reports), [r["job_id"] for r in reports if r["status"] != "passed"]
result = {"jobs": sorted({r["job_id"] for r in reports}),
          "git": sorted({r["git_revision"][:7] + ("" if r["git_diff_sha256"].startswith("e3b0c442") else "+dirty") for r in reports}),
          "cpu": sorted({f'{r["node"]}: {r["cpu_model"]}' for r in reports})}
pct = lambda xs, q: round(float(np.percentile(xs, q)), 3)
rows = {}
for cores in (8, 16):
    for arm in ("fp32", "int8"):
        rs = [r for r in reports if r["cores"] == cores and r["n3"] == arm]
        held = [x for r in rs if r["part"] != "eight" for x in r["rows"]]
        eight = [x for r in rs if r["part"] == "eight" for x in r["rows"]]
        assert len({x["id"] for x in held}) == 24 and len(eight) == 1
        rows[cores, arm] = held
        steps = [s for x in held for s in x["diar_step_s"]]
        lags = [x["lag"] for x in held]
        delays = [d for x in held for d in x["matched_word_delay_s"]]
        der = {k: sum(x["der"][k] for x in held) for k in ("miss", "false_alarm", "confusion", "reference")}
        s = {m + "WER_percent": round(100 * sum(x["metrics"][m + "_errors"] for x in held) / sum(x["metrics"][m + "_length"] for x in held), 3) for m in ("cp", "tcp")}
        s.update(
            der_proxy_percent=round(100 * (der["miss"] + der["false_alarm"] + der["confusion"]) / der["reference"], 2),
            diar_step_ms=dict(p50=round(1000 * np.percentile(steps, 50), 1), p95=round(1000 * np.percentile(steps, 95), 1), steps=len(steps)),
            diar_compute_rtf=round(sum(x["diar_wall_s"] for x in held) / sum(x["audio_seconds"] for x in held), 3),
            pipeline_rtf=round(sum(x["wall_s"] for x in held) / sum(x["audio_seconds"] for x in held), 3),
            queue_lag_s=dict(p50_of_windows=pct([l["p50"] for l in lags], 50), p99_worst_window=round(max(l["p99"] for l in lags), 3), max=round(max(l["max"] for l in lags), 3)),
            word_delay_s=dict(p50=pct(delays, 50), p95=pct(delays, 95), matched_words=len(delays)),
            peak_rss_gb=round(max(x["max_rss_kib"] for x in held + eight) / 2**20, 2),
            eight_speaker_clip=dict(identities_recovered=eight[0]["identities"]["recovered"], published_speakers=eight[0]["identities"]["published_speakers"], unknown_words=eight[0]["identities"]["unknown_words"], rtf=round(eight[0]["rtf"], 3), lag_s={k: round(v, 3) for k, v in eight[0]["lag"].items()}),
        )
        result[f"{arm}_{cores}c"] = s
words = lambda row: [{k: v for k, v in h.items() if k != "committed_at"} for h in row["hypotheses"]]
by_id = lambda rs: {x["id"]: x for x in rs}
for cores in (8, 16):
    a, b = by_id(rows[cores, "fp32"]), by_id(rows[cores, "int8"])
    result[f"windows_int8_identical_to_fp32_{cores}c"] = f"{sum(words(a[i]) == words(b[i]) for i in a)}/24"
    groups = sorted({x["meeting"] for x in a.values()})
    idx = np.random.default_rng(20260927).integers(0, len(groups), (10000, len(groups)))
    for m in ("cp", "tcp"):
        vals = []
        for arm in (a, b):
            e = np.array([sum(x["metrics"][m + "_errors"] for x in arm.values() if x["meeting"] == g) for g in groups])
            w = np.array([sum(x["metrics"][m + "_length"] for x in arm.values() if x["meeting"] == g) for g in groups])
            vals.append(e[idx].sum(1) / w[idx].sum(1))
        result[f"{m}_int8_minus_fp32_{cores}c_ci95_pp"] = [round(v, 3) for v in np.percentile(100 * (vals[1] - vals[0]), [2.5, 97.5])]
for arm in ("fp32", "int8"):
    a, b = by_id(rows[8, arm]), by_id(rows[16, arm])
    result[f"{arm}_8c_identical_to_16c"] = f"{sum(words(a[i]) == words(b[i]) for i in a)}/24"
old = by_id([x for j in (15895, 15896, 15897) for x in json.loads((OLD / f"quality-heat4-{j}.json").read_text())["rows"]])
new = by_id(rows[8, "fp32"])
result["fp32_8c_identical_to_session18_15895_15897"] = f"{sum(words(old[i]) == words(new[i]) for i in new)}/24"
Path(__file__).with_name("summary.json").write_text(json.dumps(result, indent=2) + "\n")
print(json.dumps(result, indent=2))
