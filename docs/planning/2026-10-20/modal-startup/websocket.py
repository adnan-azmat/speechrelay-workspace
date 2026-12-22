"""L4 research arm; production's FBGEMM int8 artifact cannot run on CUDA."""

import uuid
import time
from pathlib import Path

import modal

from engine_probe import benchmark, info, initialize

app = modal.App("speechrelay-startup-20261020-ws")
experiment_secret = modal.Secret.from_dict({"EXPERIMENT_AUTH": Path("/tmp/speechrelay-modal-startup-auth").read_text() if modal.is_local() else "remote-injected"})
volume = modal.Volume.from_name("speechrelay-startup-20261020")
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


gpu_image = gpu_image.add_local_file(Path(__file__).with_name("ws_helpers.py"), "/root/ws_helpers.py", copy=True)

@app.cls(secrets=[experiment_secret], image=gpu_image, gpu="L4", cpu=2, memory=16384,
         volumes={"/models": volume}, max_containers=1, min_containers=0,
         scaledown_window=300, timeout=600, startup_timeout=600, retries=0)
class L4:
    @modal.enter()
    def load(self):
        initialize(self, gpu=True)
        self.instance = uuid.uuid4().hex
        self.restored_utc_s = time.time()

    @modal.method()
    def ready(self):
        return info(self)

    @modal.method()
    def stream(self, seconds=120, sessions=1, paced=True):
        return benchmark(self, seconds, sessions, paced)

    @modal.asgi_app()
    def web(self):
        from ws_helpers import websocket_app
        return websocket_app(self)
