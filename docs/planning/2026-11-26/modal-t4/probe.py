"""T4 load test; production's FBGEMM int8 artifact cannot run on CUDA."""

import json
import uuid
import time
from pathlib import Path

import modal

from engine_probe import benchmark, info, initialize

app = modal.App("speechrelay-t4-load-20261126")
volume = modal.Volume.from_name("speechrelay-t4-load-20261126")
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
).add_local_dir(
    "/tmp/speechrelay-startup-20261020/dicon_serve", "/opt/source/dicon_serve", copy=True
).add_local_file(
    Path(__file__).with_name("engine_probe.py"), "/root/engine_probe.py", copy=True
).env({
    "PYTHONPATH": "/opt/source", "OMP_NUM_THREADS": "2", "MKL_NUM_THREADS": "2",
    "OPENBLAS_NUM_THREADS": "1", "TOKENIZERS_PARALLELISM": "false",
    "HF_HUB_OFFLINE": "1", "PYTHONUNBUFFERED": "1",
})


@app.cls(image=gpu_image, gpu="T4", cpu=(2, 2), memory=(16384, 16384),
         volumes={"/models": volume}, max_containers=1, min_containers=0,
         scaledown_window=45, timeout=600, startup_timeout=360, retries=0)
class T4:
    @modal.enter()
    def load(self):
        initialize(self, gpu=True)
        self.instance = uuid.uuid4().hex
        self.restored_utc_s = time.time()

    @modal.method()
    def stream(self, sessions: int, seconds: int):
        import torch

        torch.cuda.reset_peak_memory_stats()
        result = benchmark(self, seconds, sessions)
        result["gpu_peak_reserved_gib"] = torch.cuda.max_memory_reserved() / 2**30
        result["gpu_peak_allocated_gib"] = torch.cuda.max_memory_allocated() / 2**30
        return result


def stays_realtime(stream):
    return (
        stream["last_30s_queue_median_s"] - stream["first_30s_queue_median_s"] <= 0.5
        and stream["compute_seconds_per_audio_second"] < 1
        and all(
            row["word_count"] > 0 and row["partial_lag_s"]["p99"] <= 3
            for row in stream["per_session"]
        )
    )


@app.local_entrypoint()
def main():
    worker = T4()
    destination = Path(__file__).with_name("result.json")
    results = []

    def trial(sessions, seconds):
        result = worker.stream.remote(sessions, seconds)
        stream = result["stream"]
        passed = stays_realtime(stream)
        result["realtime_screen_pass"] = passed
        results.append(result)
        destination.write_text(json.dumps(results, indent=2) + "\n")
        print(json.dumps({
            **{k: v for k, v in stream.items() if k != "timeline"},
            "realtime_screen_pass": passed,
        }), flush=True)
        return passed

    largest_pass = 0
    for sessions in range(1, 9):
        if not trial(sessions, 120):
            break
        largest_pass = sessions
    for sessions in range(largest_pass, 0, -1):
        if trial(sessions, 300):
            break
