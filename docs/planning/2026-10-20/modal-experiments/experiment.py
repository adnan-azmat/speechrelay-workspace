"""Private Modal measurements; no production credentials or HTTP endpoints.

Prepare /tmp/speechrelay-modal-20261020 from the committed core archive first.
Deploy for memory snapshot support, invoke with runner.py, and stop afterwards.
"""

import dataclasses
import hashlib
import json
import os
import time
import uuid
from pathlib import Path

import modal

APP_NAME = "speechrelay-experiment-20261020"
app = modal.App(APP_NAME)
volume = modal.Volume.from_name(APP_NAME)
context = Path("/tmp/speechrelay-modal-20261020")
image = modal.Image.from_dockerfile(
    context / "Dockerfile.cpu", context_dir=context
).env(
    {
        "OMP_PROC_BIND": "false",
        "OMP_NUM_THREADS": "8",
        "MKL_NUM_THREADS": "8",
        "OPENBLAS_NUM_THREADS": "1",
        "TOKENIZERS_PARALLELISM": "false",
        "HF_HUB_OFFLINE": "1",
    }
)


def initialize(owner, gpu=False):
    start = time.perf_counter()
    import numpy as np
    import soundfile as sf
    import torch

    from dicon_serve.pipeline import PipelineConfig
    from dicon_serve.service.heat_engine import HeatPipeline, HeatStreamingEngine
    from dicon_serve.service.real_engine import RealEngineConfig

    imported = time.perf_counter()
    kwargs = dict(
        sortformer_nemo="/models/sortformer.nemo",
        threads=2 if gpu else 8,
        blank_bias=0.5,
        diar_fifo_len=192,
        diar_spkcache_update_period=198,
        require_artifact_hashes=True,
    )
    if gpu:
        cfg = PipelineConfig(nemo_path="/models/heat4.nemo", fuse_fddt_layers=False, **kwargs)
        cfg.device = "cuda:0"

        class GPUHeatEngine(HeatStreamingEngine):
            def _prepare_asr_work(self, *args, **kwargs):
                work = super()._prepare_asr_work(*args, **kwargs)
                if work is None:
                    return None
                return dataclasses.replace(work, stno=work.stno.to(self.pipeline.cfg.device))

        engine_type = GPUHeatEngine
    else:
        cfg = PipelineConfig(prequant_artifact="/models/heat4_int8", **kwargs)
        engine_type = HeatStreamingEngine
    pipeline = HeatPipeline(cfg)
    owner.engine = engine_type(
        RealEngineConfig(cfg, max_sortformer_sessions=1 if gpu else 4), pipeline=pipeline
    )
    loaded = time.perf_counter()
    if gpu:
        # Exercise the real streaming path, including lazy CUDA compilation.
        audio, rate = sf.read("/models/two-speaker-120s.wav", dtype="float32")
        assert rate == 16000
        run_stream(owner.engine, np.asarray(audio[:20 * rate]), sessions=1, paced=False)
        torch.cuda.synchronize()
    else:
        owner.engine.warmup()
    ready = time.perf_counter()
    owner.startup = {
        "import_s": imported - start,
        "model_engine_load_s": loaded - imported,
        "warmup_s": ready - loaded,
        "initialization_s": ready - start,
        "asr_load_s": pipeline.load_asr_s,
        "torch_version": torch.__version__,
        "torch_threads": torch.get_num_threads(),
        "cpu_model": next(
            (line.split(":", 1)[1].strip() for line in Path("/proc/cpuinfo").read_text().splitlines()
             if line.startswith("model name")), "unknown"
        ),
        "gpu": torch.cuda.get_device_name(0) if gpu else None,
        "serving_config": dataclasses.asdict(cfg),
    }
    print("INITIALIZED " + json.dumps(owner.startup), flush=True)


def run_stream(engine, audio, sessions=1, paced=True):
    import numpy as np
    import torch

    from dicon_serve.service.engine import AudioWork
    from dicon_serve.service.protocol import Mode
    from dicon_serve.service.session import Session

    ids = [uuid.uuid4().hex for _ in range(sessions)]
    for sid in ids:
        engine.open(Session(sid, sid, Mode.MT, 8))
    rows = {sid: {"partials": 0, "words": [], "partial_lag_s": [], "completed": 0} for sid in ids}
    timeline = []
    start, cpu_start, virtual = time.perf_counter(), time.process_time(), 0.0
    for begin in range(0, len(audio), 5120):
        end = min(begin + 5120, len(audio))
        audio_end = end / 16000
        if paced:
            time.sleep(max(0.0, audio_end - (time.perf_counter() - start)))
        before = time.perf_counter()
        with torch.inference_mode():
            events = engine.process([
                AudioWork(sid, audio[begin:end], final=end == len(audio)) for sid in ids
            ])
        if engine.pipeline.cfg.device != "cpu":
            torch.cuda.synchronize()
        step = time.perf_counter() - before
        virtual = max(virtual, audio_end) + step
        emitted_at = time.perf_counter() - start if paced else virtual
        timeline.append({"audio_s": audio_end, "step_s": step, "queue_lag_s": emitted_at - audio_end})
        for sid, output in events.items():
            for event in output:
                if event.kind == "partial":
                    rows[sid]["partials"] += 1
                    rows[sid]["words"].extend(event.payload["appended"])
                    rows[sid]["partial_lag_s"].append(emitted_at - event.payload["audio_end_s"])
                if event.kind == "completed":
                    rows[sid]["completed"] += 1
    elapsed = time.perf_counter() - start
    for sid in ids:
        assert rows[sid]["completed"] == 1, "session did not finish"

    def stats(values):
        return {"p50": float(np.percentile(values, 50)), "p95": float(np.percentile(values, 95)),
                "p99": float(np.percentile(values, 99)), "max": float(max(values))} if values else None

    lag = [r["queue_lag_s"] for r in timeline]
    summaries = []
    for row in rows.values():
        summaries.append({
            "completed": row["completed"], "partials": row["partials"],
            "word_count": len(row["words"]),
            "transcript_sha256": hashlib.sha256(" ".join(row["words"]).encode()).hexdigest(),
            "partial_lag_s": stats(row["partial_lag_s"]),
        })
    return {
        "audio_seconds": len(audio) / 16000, "sessions": sessions, "paced": paced,
        "wall_s": elapsed, "cpu_s": time.process_time() - cpu_start,
        "inference_work_s": sum(r["step_s"] for r in timeline),
        "compute_seconds_per_audio_second": sum(r["step_s"] for r in timeline) / (len(audio) / 16000),
        "queue_lag_s": stats(lag),
        "queue_slope_s_per_s": float(np.polyfit([r["audio_s"] for r in timeline], lag, 1)[0]),
        "first_30s_queue_median_s": float(np.median([r["queue_lag_s"] for r in timeline if r["audio_s"] <= 30])),
        "last_30s_queue_median_s": float(np.median([r["queue_lag_s"] for r in timeline if r["audio_s"] >= len(audio) / 16000 - 30])),
        "per_session": summaries, "timeline": timeline,
    }


def info(owner):
    import resource

    return {"instance": owner.instance, "startup": owner.startup,
            "peak_rss_gib": resource.getrusage(resource.RUSAGE_SELF).ru_maxrss / 2**20}


def benchmark(owner, seconds=120, sessions=1, paced=True):
    import soundfile as sf

    audio, rate = sf.read("/models/two-speaker-120s.wav", dtype="float32")
    assert rate == 16000 and 0 < seconds <= 120 and 1 <= sessions <= 4
    return {**info(owner), "stream": run_stream(owner.engine, audio[:int(seconds * rate)], sessions, paced)}


@app.cls(image=image, cpu=8, memory=8192, volumes={"/models": volume},
         max_containers=1, min_containers=0, scaledown_window=2,
         timeout=600, startup_timeout=600, retries=0)
class CPU:
    @modal.enter()
    def load(self):
        initialize(self)
        self.instance = uuid.uuid4().hex

    @modal.method()
    def ready(self):
        return info(self)

    @modal.method()
    def stream(self, seconds=120, sessions=1, paced=True):
        return benchmark(self, seconds, sessions, paced)


@app.cls(image=image, cpu=8, memory=8192, volumes={"/models": volume},
         enable_memory_snapshot=True, max_containers=1, min_containers=0,
         scaledown_window=2, timeout=600, startup_timeout=600, retries=0)
class CPUSnapshot:
    @modal.enter(snap=True)
    def load(self):
        initialize(self)

    @modal.enter(snap=False)
    def restored(self):
        self.instance = uuid.uuid4().hex

    @modal.method()
    def ready(self):
        return info(self)

    @modal.method()
    def stream(self, seconds=120, sessions=1, paced=True):
        return benchmark(self, seconds, sessions, paced)
