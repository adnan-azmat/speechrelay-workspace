"""#256 summary: HEAT4 + N3 on one NVIDIA A40 (Slurm 15955-15957) against the
served CPU int8 build: the same 24 windows (session 18, 15895-15897) and the
same lockstep concurrency on 16 CPU cores (15958; peak_gpu_gb is RSS there)."""
import glob
import json
from pathlib import Path

import numpy as np

E = Path("/home3/adnan/exp/gpu-heat4-20260927")
CPU = Path("/home3/adnan/exp/heat4-int8-artifact-20260927")
quality = json.loads((E / "gpu-quality-fp32-15955.json").read_text())
assert quality["status"] == "passed" and len(quality["runs"]) == 24
cpu = {x["id"]: x for j in (15895, 15896, 15897) for x in json.loads((CPU / f"quality-heat4-{j}.json").read_text())["rows"]}
gpu = {x["id"]: x for x in quality["runs"]}
key = lambda hyps: [(h["speaker"], h["words"]) for h in hyps]
rate = lambda rows, m: round(100 * sum(x["metrics"][m + "_errors"] for x in rows) / sum(x["metrics"][m + "_length"] for x in rows), 3)
result = {
    "gpu": quality["gpu"], "torch": quality["torch_version"], "cuda": quality["cuda"],
    "git": quality["git_revision"][:7] + ("" if quality["git_diff_sha256"].startswith("e3b0c442") else "+dirty"),
    "quality": {
        "gpu_fp32_cpWER_percent": rate(gpu.values(), "cp"), "gpu_fp32_tcpWER_percent": rate(gpu.values(), "tcp"),
        "cpu_int8_cpWER_percent": rate(cpu.values(), "cp"), "cpu_int8_tcpWER_percent": rate(cpu.values(), "tcp"),
        "windows_same_words_and_speakers_as_cpu_int8": f"{sum(key(gpu[i]['hypotheses']) == key([h for h in cpu[i]['hypotheses'] if h['words']]) for i in gpu)}/24",
        # The quality mode has no warm-up session, so its first window carries
        # the one-time flex_attention compile (a single 19 s step).
        "first_window_step_max_s": round(quality["runs"][0]["lag"]["step_max"], 2),
        "lag_p99_worst_window_after_first_s": round(max(x["lag"]["queue_p99"] for x in quality["runs"][1:]), 3),
    },
}
for path in sorted(glob.glob(str(E / "gpu-concurrent-*.json"))):
    r = json.loads(Path(path).read_text())
    if r["job_id"] not in ("15956", "15957", "15958"):
        continue
    name = "cpu16_int8" if r.get("cpu_model") else r["dtype"]
    result[f"concurrent_{name}"] = {
        "job": r["job_id"], "status": r["status"], "node": r["node"], "cpu_model": r.get("cpu_model"),
        "stopped_by": r.get("error"),
        "runs": [{"sessions": x["sessions"], "peak_gpu_gb": round(x["peak_gpu_gb"], 2),
                  **{k: round(v, 3) for k, v in x["lag"].items()},
                  "speakers_per_session": sorted({len(v) for v in x["speakers_per_session"].values()}),
                  "words_per_session": sorted(set(x["words_per_session"].values()))} for x in r["runs"]],
    }
Path(__file__).with_name("summary.json").write_text(json.dumps(result, indent=2) + "\n")
print(json.dumps(result, indent=2))
