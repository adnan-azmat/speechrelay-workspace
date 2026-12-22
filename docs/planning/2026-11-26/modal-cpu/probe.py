"""Ephemeral, private CPU baseline using the existing SpeechRelay engine."""
import hashlib
import json
import os
import time
import uuid
from pathlib import Path

import modal

name = "speechrelay-cpu-baseline-20261126"
volume = modal.Volume.from_name(name)
context = Path("/tmp/speechrelay-modal-20261020")
image = modal.Image.from_dockerfile(context / "Dockerfile.cpu", context_dir=context).env(
    {"OMP_NUM_THREADS": "2", "MKL_NUM_THREADS": "2", "OPENBLAS_NUM_THREADS": "1",
     "HF_HUB_OFFLINE": "1", "TOKENIZERS_PARALLELISM": "false"}
)
cores = int(os.environ.get("SPEECHRELAY_PROBE_CORES", "2"))
image = image.env({"SPEECHRELAY_PROBE_CORES": str(cores), "OMP_NUM_THREADS": str(cores), "MKL_NUM_THREADS": str(cores)})
app = modal.App(f"{name}-{cores}c")

def initialize(owner):
    start = time.perf_counter()
    import torch

    from dicon_serve.pipeline import PipelineConfig
    from dicon_serve.service.heat_engine import HeatPipeline, HeatStreamingEngine
    from dicon_serve.service.real_engine import RealEngineConfig

    imported = time.perf_counter()
    kwargs = dict(
        sortformer_nemo="/models/sortformer.nemo",
        threads=cores,
        blank_bias=0.5,
        diar_fifo_len=192,
        diar_spkcache_update_period=198,
        require_artifact_hashes=True,
    )
    cfg = PipelineConfig(prequant_artifact="/models/heat4_int8", **kwargs)
    pipeline = HeatPipeline(cfg)
    owner.engine = HeatStreamingEngine(RealEngineConfig(cfg, max_sortformer_sessions=4), pipeline=pipeline)
    loaded = time.perf_counter()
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
        "gpu": None,
    }
    print("INITIALIZED " + json.dumps(owner.startup), flush=True)


def run_stream(engine, audio, sessions=1, paced=True, speakers=2):
    import numpy as np
    import torch

    from dicon_serve.service.engine import AudioWork
    from dicon_serve.service.protocol import Mode
    from dicon_serve.service.session import Session

    ids = [uuid.uuid4().hex for _ in range(sessions)]
    for sid in ids:
        engine.open(Session(sid, sid, Mode.MT, speakers))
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


def benchmark(owner, seconds=120, sessions=1, paced=True, speakers=2):
    import soundfile as sf

    assert seconds in (120, 300) and 1 <= sessions <= 4
    clip = "/models/two-speaker-120s.wav" if seconds == 120 else "/models/two-speaker-long.wav"
    audio, rate = sf.read(clip, frames=seconds * 16000, dtype="float32")
    assert rate == 16000 and len(audio) == seconds * rate
    return {**info(owner), "stream": run_stream(owner.engine, audio[:int(seconds * rate)], sessions, paced, speakers)}



@app.cls(image=image,
         cpu=(cores, cores), memory=(8192, 8192), volumes={"/models": volume},
         max_containers=1, scaledown_window=10, timeout=660, startup_timeout=300)
class Worker:
    @modal.enter()
    def load(self):
        initialize(self)
        self.instance = "single-worker"

    @modal.method()
    def stream(self, sessions: int, seconds: int):
        stats_path = Path("/sys/fs/cgroup/cpu.stat")
        before = stats_path.read_text() if stats_path.exists() else None
        result = benchmark(self, sessions=sessions, seconds=seconds)
        result["cpu_stat_before"] = before
        result["cpu_stat_after"] = stats_path.read_text() if stats_path.exists() else None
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
    worker = Worker()
    destination = Path(__file__).with_name(f"result-{cores}c.json")
    results = []

    def trial(sessions, seconds):
        result = worker.stream.remote(sessions, seconds)
        stream = result["stream"]
        result["realtime_screen_pass"] = stays_realtime(stream)
        results.append(result)
        destination.write_text(json.dumps(results, indent=2) + "\n")
        print(json.dumps({
            **{k: v for k, v in stream.items() if k != "timeline"},
            "realtime_screen_pass": result["realtime_screen_pass"],
        }), flush=True)
        return result["realtime_screen_pass"]

    largest_pass = 0
    for sessions in (1, 2, 3, 4):
        if not trial(sessions, 120):
            break
        largest_pass = sessions
    for sessions in range(largest_pass, 0, -1):
        if trial(sessions, 300):
            break
