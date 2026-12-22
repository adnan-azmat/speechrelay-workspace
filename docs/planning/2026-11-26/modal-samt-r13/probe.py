"""Private r13 component replay on one Modal T4."""

import json
import os
import subprocess
from pathlib import Path

import modal

app = modal.App("speechrelay-samt-r13-t4-20261126")
volume = modal.Volume.from_name("speechrelay-samt-r13-t4-20261126")
gpu_image = modal.Image.from_registry(
    "nvidia/cuda:12.4.1-devel-ubuntu22.04", add_python="3.10"
).add_local_file(
    "/tmp/speechrelay-modal-gpu-constraints.txt", "/tmp/gpu-constraints.txt", copy=True
).env({"PIP_CONSTRAINT": "/tmp/gpu-constraints.txt", "PIP_NO_CACHE_DIR": "1"}).run_commands(
    "pip install --no-cache-dir "
    "torch==2.6.0+cu124 torchaudio==2.6.0+cu124 "
    "--index-url https://download.pytorch.org/whl/cu124 "
    "--extra-index-url https://pypi.org/simple"
).run_commands(
    "pip install 'nemo_toolkit[asr] @ https://github.com/NVIDIA/NeMo/archive/"
    "8cad3a635a36782cb91571edcb4d1c4ec07b836e.tar.gz#sha256="
    "491f50f441c4097b95417a93286171a9fc92582acca71c7492d00d500247f9f0' "
    "numpy==1.26.4 omegaconf==2.3.0 soundfile==0.13.1"
).run_commands(
    "command -v g++ || (chmod 1777 /tmp && apt-get update && apt-get install -y g++)",
    "CC=gcc CXX=g++ pip install jiwer==3.1.0 meeteval==0.4.3 pyarrow"
).add_local_dir(
    "/tmp/speechrelay-samt-r13-20261126", "/home3/adnan", copy=True
).add_local_file(
    Path(__file__).with_name("replay.py"), "/root/replay.py", copy=True
).env({
    "OMP_NUM_THREADS": "2", "MKL_NUM_THREADS": "2", "OPENBLAS_NUM_THREADS": "1",
    "HF_HUB_OFFLINE": "1", "TRANSFORMERS_OFFLINE": "1", "PYTHONUNBUFFERED": "1",
})


@app.function(image=gpu_image, gpu="T4", cpu=(2, 2), memory=(16384, 16384),
              volumes={"/weights": volume}, max_containers=1, timeout=600, retries=0)
def benchmark(seconds: int):
    for asset in Path("/weights").rglob("*"):
        relative = asset.relative_to("/weights")
        if not asset.is_file() or relative.parts[0] not in ("DiCoN_NTU", "exp"):
            continue
        target = Path("/home3/adnan") / relative
        target.parent.mkdir(parents=True, exist_ok=True)
        if not target.exists():
            target.symlink_to(asset)
    results = []
    for stage in ("n3d", "samt"):
        env = os.environ.copy()
        research = "/home3/adnan/DiCoN_NTU"
        tree = "/home3/adnan/DiCoN_NTU-worktrees/research20260924/short-experiments"
        env["PYTHONPATH"] = (
            "/home3/adnan/repos/n3d/Speech:" + research if stage == "n3d" else ":".join(
                (tree, research, tree + "/scripts/short_research", research + "/scripts/research20260925",
                 research + "/scripts/research20260925/convolution", research + "/scripts/research20260926/latency")
            )
        )
        process = subprocess.Popen(
            ["python", "/root/replay.py", stage, "--seconds", str(seconds)],
            env=env, stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True,
        )
        assert process.stdout is not None
        for line in process.stdout:
            print(line, end="", flush=True)
            if line.startswith("MODAL_SAMT_RESULT "):
                results.append(json.loads(line.split(" ", 1)[1]))
        if process.wait() != 0:
            return {"failed_stage": stage, "results": results}
    return {"results": results}


@app.local_entrypoint()
def main(seconds: int = 30):
    result = benchmark.remote(seconds)
    Path(__file__).with_name(f"result-{seconds}s.json").write_text(
        json.dumps(result, indent=2) + "\n"
    )
    if "failed_stage" in result:
        raise RuntimeError(f"Replay failed in {result['failed_stage']}")
