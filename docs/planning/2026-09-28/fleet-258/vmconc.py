"""Lockstep concurrency on a fleet worker, inside the served container (#258).

Uses only the served code and the served HEAT4 settings (as server.py builds
them): pre-quantized int8 ASR, N3 fp32 with the dense CPU attention, FIFO 192
with update period 200, the ASR fast paths from HeatPipeline, 16 threads. N
copies of a clip in one engine; every 320 ms chunk of every session is served
by one engine call; audio arrives in real time and work queues behind it (the
method of Slurm 15958 and 16092/16093). Writes one JSON per session count.
Usage: python vmconc.py <wav> <out.json> <sessions>
"""

import json
import os
import resource
import sys
import time

import numpy as np
import soundfile as sf
import torch

from dicon_serve.pipeline import PipelineConfig
from dicon_serve.service.engine import AudioWork
from dicon_serve.service.heat_engine import HeatPipeline, HeatStreamingEngine
from dicon_serve.service.protocol import Mode
from dicon_serve.service.real_engine import RealEngineConfig
from dicon_serve.service.session import Session

wav, out, n = sys.argv[1], sys.argv[2], int(sys.argv[3])
report = {"status": "failed", "sessions": n, "cpu_model": next(
    line.split(":", 1)[1].strip() for line in open("/proc/cpuinfo") if line.startswith("model name")),
    "cpu_count": os.cpu_count(), "affinity": len(os.sched_getaffinity(0)), "torch": torch.__version__}
try:
    cfg = PipelineConfig(
        prequant_artifact=os.environ["DICON_HEAT4_ARTIFACT"], require_artifact_hashes=True,
        sortformer_nemo=os.environ.get("DICON_SORTFORMER_NEMO"), threads=int(os.environ.get("DICON_THREADS", "16")),
        diar_mask_mode="hard", blank_bias=0.5, diar_fifo_len=192, diar_spkcache_update_period=200,
    )
    pipeline = HeatPipeline(cfg)
    report["n3_dense"] = pipeline.diarizer.model.encoder.dense_cpu_attention
    engine = HeatStreamingEngine(
        RealEngineConfig(cfg, max_sortformer_sessions=max(4, n), max_asr_rows=max(16, 4 * n)), pipeline=pipeline)
    audio, rate = sf.read(wav, dtype="float32")
    assert rate == 16000
    audio = np.asarray(audio, dtype=np.float32)

    def run(streams, ids):
        for sid in ids:
            engine.open(Session(sid, sid, Mode.MT, 8))
        longest = max(len(s) for s in streams)
        virtual, timeline, words = 0.0, [], {sid: 0 for sid in ids}
        cpu = time.process_time()
        for start in range(0, longest, 5120):
            end = min(start + 5120, longest)
            work = [AudioWork(sid, s[start:end], final=end >= len(s)) for sid, s in zip(ids, streams) if start < len(s)]
            t = time.perf_counter()
            result = engine.process(work)
            step = time.perf_counter() - t
            virtual = max(virtual, end / 16000) + step
            timeline.append((end / 16000, step, virtual - end / 16000))
            for sid, events in result.items():
                words[sid] += sum(len(e.payload["_words"]) for e in events if e.kind == "final")
        return timeline, words, time.process_time() - cpu

    run([audio[: 10 * 16000]], ["warmup"])
    timeline, words, cpu_s = run([audio] * n, [f"s{i}" for i in range(n)])
    t = np.array([x[0] for x in timeline])
    q = np.array([x[2] for x in timeline])[:-1]
    minute = t[:-1]
    report.update(
        status="passed", audio_seconds=float(t[-1]), words=words, cpu_s=round(cpu_s, 1),
        compute_s_per_audio_s=round(sum(x[1] for x in timeline) / t[-1], 3),
        queue_p50=float(np.percentile(q, 50)), queue_p99=float(np.percentile(q, 99)), queue_max=float(q.max()),
        slope_s_per_s=float(np.polyfit(minute, q, 1)[0]),
        first_minute_median=float(np.median(q[minute <= 60])), last_minute_median=float(np.median(q[minute >= minute[-1] - 60])),
        end_step_s=float(timeline[-1][1]), peak_rss_gb=resource.getrusage(resource.RUSAGE_SELF).ru_maxrss / 2**20,
        timeline=[[round(a, 2), round(b, 4), round(c, 3)] for a, b, c in timeline],
    )
except Exception as exc:
    report.update(error_type=type(exc).__name__, error=str(exc))
    raise
finally:
    with open(out, "w") as f:
        json.dump(report, f)
