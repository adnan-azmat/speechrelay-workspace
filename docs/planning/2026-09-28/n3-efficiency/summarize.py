"""Summary of the 2026-09-28 CPU efficiency runs (N3 attention, FIFO, ASR arms,
concurrency). Reads /home3/adnan/exp/{n3,asr}-efficiency-20260928 and writes
summary.json beside this file."""
import glob
import json
from pathlib import Path

import numpy as np

N3 = Path("/home3/adnan/exp/n3-efficiency-20260928")
ASR = Path("/home3/adnan/exp/asr-efficiency-20260928")
words = lambda row: [h["words"] for h in row["hypotheses"]]


def quality(root, jobs, control):
    arms = {}
    for job in jobs:
        for path in glob.glob(str(root / f"n3-*-{job}.json")):
            r = json.loads(Path(path).read_text())
            arms.setdefault(r["n3"], []).append(r)
    rows = lambda k: {x["id"]: x for r in arms[k] for x in r["rows"]}
    base, out = rows(control), {}
    for arm in sorted(arms):
        assert all(r["status"] == "passed" for r in arms[arm]), arm
        R = rows(arm)
        assert len(R) == 24, (arm, len(R))
        audio = sum(x["audio_seconds"] for x in R.values())
        delays = np.concatenate([x["matched_word_delay_s"] for x in R.values()])
        der = [sum(x["der"][m] for x in R.values()) for m in ("miss", "false_alarm", "confusion", "reference")]
        diffs = [np.abs(np.array(x["n3_probabilities"]) - np.array(base[i]["n3_probabilities"])).max()
                 for i, x in R.items() if np.shape(x["n3_probabilities"]) == np.shape(base[i]["n3_probabilities"])]
        out[arm] = {
            "jobs": sorted({r["job_id"] for r in arms[arm]}), "cpu": sorted({r["cpu_model"] for r in arms[arm]}),
            "n3_s_per_audio_s": round(sum(x["diar_wall_s"] for x in R.values()) / audio, 3),
            "asr_encoder_s_per_audio_s": round(sum(x["asr_encoder_wall_s"] for x in R.values()) / audio, 3),
            "pipeline_rtf": round(sum(x["wall_s"] for x in R.values()) / audio, 3),
            **{m + "WER_percent": round(100 * sum(x["metrics"][m + "_errors"] for x in R.values()) / sum(x["metrics"][m + "_length"] for x in R.values()), 2) for m in ("cp", "tcp")},
            "der_proxy_percent": round(100 * sum(der[:3]) / der[3], 2),
            "word_delay_p50_p95_s": [round(float(np.percentile(delays, q)), 2) for q in (50, 95)],
            f"windows_same_words_as_{control}": f"{sum(words(x) == words(base[i]) for i, x in R.items())}/24",
            f"max_n3_probability_difference_vs_{control}": float(max(diffs)) if diffs else None,
        }
    return out


result = {
    "n3_attention_16_cores": quality(N3, [16072, 16075, 16078], "base-f264-u222"),
    "n3_attention_8_cores": quality(N3, [16073, 16076, 16079], "base-f264-u222"),
    "n3_fifo_16_cores_on_sdpa": quality(N3, [16074, 16077, 16080], "sdpa-f264-u222"),
    "asr_16_cores_on_n3_sdpa": quality(ASR, [16085, 16086, 16087], "asr-control-n3-sdpa-f264-u222"),
    "eight_speaker_clip_16_cores": {},
    "concurrency": {},
}
for path in sorted(glob.glob(str(N3 / "n3-*-eight-16081.json"))):
    r = json.loads(Path(path).read_text()); x = r["rows"][0]
    result["eight_speaker_clip_16_cores"][r["n3"]] = dict(identities_recovered=x["identities"]["recovered"], words=len(x["hypotheses"]), n3_s_per_audio_s=round(x["diar_wall_s"] / x["audio_seconds"], 3), rtf=round(x["rtf"], 3))
for path in sorted(glob.glob(str(N3 / "concurrent-*.json"))):
    r = json.loads(Path(path).read_text())
    result["concurrency"][f"{r['arm']}_{r['cores']}c"] = {
        "job": r["job_id"], "status": r["status"], "cpu": r["cpu_model"],
        "runs": [{k: (round(v, 4) if isinstance(v, float) else v) for k, v in x.items() if k not in ("timeline", "speakers")} for x in r["runs"]],
    }
Path(__file__).with_name("summary.json").write_text(json.dumps(result, indent=2) + "\n")
print(json.dumps({k: v for k, v in result.items() if k != "concurrency"}, indent=1))
