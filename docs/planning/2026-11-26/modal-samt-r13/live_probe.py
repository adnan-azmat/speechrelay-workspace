"""Private r13 component replay on one Modal T4."""

import json
import os
import subprocess
import socket
import shutil
import tempfile
import time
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
).add_local_file(
    Path(__file__).with_name("live.py"), "/root/live.py", copy=True
).add_local_file(
    Path(__file__).with_name("conditioning.py"), "/root/conditioning.py", copy=True
).env({
    "OMP_NUM_THREADS": "2", "MKL_NUM_THREADS": "2", "OPENBLAS_NUM_THREADS": "1",
    "HF_HUB_OFFLINE": "1", "TRANSFORMERS_OFFLINE": "1", "PYTHONUNBUFFERED": "1",
})


def link_assets():
    for asset in Path("/weights").rglob("*"):
        relative = asset.relative_to("/weights")
        if not asset.is_file() or relative.parts[0] not in ("DiCoN_NTU", "exp"):
            continue
        target = Path("/home3/adnan") / relative
        target.parent.mkdir(parents=True, exist_ok=True)
        if not target.exists():
            if asset.name == "se_dicon.nemo":
                shutil.copyfile(asset, target)
            else:
                target.symlink_to(asset)
def stage_environment(stage):
    env = os.environ.copy()
    research = "/home3/adnan/DiCoN_NTU"
    tree = "/home3/adnan/DiCoN_NTU-worktrees/research20260924/short-experiments"
    env["PYTHONPATH"] = (
        "/home3/adnan/repos/n3d/Speech:" + research if stage == "n3d" else ":".join(
            (tree, research, tree + "/scripts/short_research", research + "/scripts/research20260925",
             research + "/scripts/research20260925/convolution", research + "/scripts/research20260926/latency")
        )
    )
    return env


def gpu_memory_mib():
    try:
        values = subprocess.check_output(
            ["nvidia-smi", "--query-gpu=memory.used", "--format=csv,noheader,nounits"],
            text=True, timeout=5,
        )
        return int(values.strip().splitlines()[0])
    except (OSError, subprocess.SubprocessError, ValueError, IndexError):
        return 0


class StartupFailure(Exception):
    pass


@app.function(image=gpu_image, gpu="T4", cpu=(2, 2), memory=(16384, 16384),
              volumes={"/weights": volume}, max_containers=1, timeout=950, retries=0)
def benchmark(sessions: int, seconds: int, incremental: bool):
    link_assets()
    with tempfile.TemporaryDirectory() as scratch:
        folder = Path(scratch)
        clock = folder / "clock"
        children = []
        peak_vram_mib = 0
        started = False
        startup_failure = None
        try:
            for session in range(sessions):
                pair = socket.socketpair()
                try:
                    for stage, channel in zip(("n3d", "samt"), pair):
                        label = f"{session}-{stage}"
                        ready = folder / f"{label}.ready"
                        log = folder / f"{label}.log"
                        fd = channel.fileno()
                        env = stage_environment(stage)
                        env["SPEECHRELAY_INCREMENTAL_CONDITIONING"] = str(int(incremental))
                        with log.open("w") as output:
                            process = subprocess.Popen(
                                ["python", "/root/live.py", stage, str(fd), str(seconds), str(ready), str(clock)],
                                env=env, pass_fds=(fd,),
                                stdout=output, stderr=subprocess.STDOUT,
                            )
                        children.append((label, process, ready, log))
                        load_deadline = time.monotonic() + 210
                        next_sample = 0.0
                        while process.poll() is None and not ready.is_file() and time.monotonic() < load_deadline:
                            if time.monotonic() >= next_sample:
                                peak_vram_mib = max(peak_vram_mib, gpu_memory_mib())
                                next_sample = time.monotonic() + 3
                            time.sleep(0.25)
                        if not ready.is_file():
                            raise StartupFailure(f"{label}: child exit {process.poll()} before readiness")
                        print(f"{label} ready, GPU memory {gpu_memory_mib()} MiB", flush=True)
                finally:
                    for channel in pair:
                        channel.close()
            deadline = time.monotonic() + 330
            started = False
            while True:
                failed = any(process.poll() not in (0, None) for _, process, _, _ in children)
                if failed or all(process.poll() is not None for _, process, _, _ in children):
                    break
                now = time.monotonic()
                if not started and all(ready.is_file() for _, _, ready, _ in children):
                    temporary = folder / "clock.tmp"
                    temporary.write_text(str(now + 1))
                    temporary.replace(clock)
                    started = True
                    deadline = now + seconds + 100
                if now > deadline:
                    break
                peak_vram_mib = max(peak_vram_mib, gpu_memory_mib())
                time.sleep(1)
        except StartupFailure as exc:
            startup_failure = str(exc)
            print(startup_failure, flush=True)
        finally:
            for _, process, _, _ in children:
                if process.poll() is None:
                    process.terminate()
            for _, process, _, _ in children:
                try:
                    process.wait(timeout=5)
                except subprocess.TimeoutExpired:
                    process.kill()
                    process.wait()
        result = summarize(children, sessions, seconds, started, peak_vram_mib)
        result["startup_failure"] = startup_failure
        return result


def summarize(children, sessions, seconds, started, peak_vram_mib):
    results = {}
    exits = {}
    for label, process, _, log in children:
        lines = log.read_text(errors="replace").splitlines()
        results[label] = [
            json.loads(line.split(" ", 1)[1]) for line in lines if line.startswith("LIVE_RESULT ")
        ]
        exits[label] = process.returncode
        if process.returncode:
            print(label, "\n".join(lines[-22:]), flush=True)
    return dict(sessions=sessions, seconds=seconds, started=started, results=results,
                exits=exits, peak_vram_mib=peak_vram_mib)



@app.local_entrypoint()
def main(sessions: int = 1, seconds: int = 120, incremental: bool = False):
    result = benchmark.remote(sessions, seconds, incremental)
    suffix = "-incremental" if incremental else ""
    Path(__file__).with_name(f"live-{sessions}x{seconds}s{suffix}.json").write_text(
        json.dumps(result, indent=2) + "\n"
    )
    print(json.dumps(result), flush=True)
