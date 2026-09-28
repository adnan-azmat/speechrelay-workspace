"""Slurm-only: concurrent HEAT4 sessions on CPU with an N3 efficiency arm.

Stack variant of n3conc.py (ASR arms added, 2026-09-28). Same lockstep method as ../../2026-09-27/gpu-heat4/gpuheat4.py --cpu-cores
(job 15958), so results compare with it directly: N copies of the synthetic
eight-speaker 120 s clip in one engine, every 320 ms chunk of every session
served by one engine call, audio arriving in real time and work queueing
behind it. The served CPU build (pre-quantized int8 ASR, FDDT fused, N3
batched across sessions); only N3's arm, FIFO and update period change.
"""

import argparse
import hashlib
import json
import os
import resource
import subprocess
import sys
import time
from pathlib import Path

assert os.environ.get("SLURM_JOB_ID"), "run through sbatch, never on the login node"
p = argparse.ArgumentParser()
p.add_argument("--cores", type=int, required=True)
p.add_argument("--sessions", type=int, nargs="+", default=[1, 2])
p.add_argument("--arm", default="base")
p.add_argument("--fifo", type=int, default=264)
p.add_argument("--update", type=int, default=222)
p.add_argument("--diar-int8", action="store_true")
p.add_argument("--asr-arm", default="control")
a = p.parse_args()

ROOT = Path("/home3/adnan/exp/stack-efficiency-20260928")
PREQUANT = "/home3/adnan/exp/heat4-int8-artifact-20260927/heat4_int8"
EIGHT = "/home3/adnan/exp/heat4-integration-20260927/eight-120s.wav"
name = f"asr-{a.asr_arm}-n3-{a.arm}-f{a.fifo}-u{a.update}" + ("-int8" if a.diar_int8 else "")
# The session count is in the name: one process runs one count, and the
# first version of this file let each count overwrite the last (job 16092).
output = ROOT / f"concurrent-{name}-c{a.cores}-n{a.sessions[0]}-{os.environ['SLURM_JOB_ID']}.json"
report = {
    "status": "failed", "arm": name, "cores": a.cores, "job_id": os.environ["SLURM_JOB_ID"],
    "node": os.uname().nodename,
    "git_revision": subprocess.check_output(["git", "rev-parse", "HEAD"], text=True).strip(),
    "git_diff_sha256": hashlib.sha256(subprocess.check_output(["git", "diff", "HEAD"])).hexdigest(),
    "harness_sha256": hashlib.sha256(Path(__file__).read_bytes()).hexdigest(),
    "patch_sha256": hashlib.sha256(Path(__file__).with_name("n3patch.py").read_bytes()).hexdigest(),
    "runs": [],
}
try:
    cores = {}
    for cpu in sorted(os.sched_getaffinity(0)):
        d = Path(f"/sys/devices/system/cpu/cpu{cpu}/topology")
        cores.setdefault(((d / "physical_package_id").read_text(), (d / "core_id").read_text()), cpu)
    chosen = list(cores.values())[: a.cores]
    assert len(chosen) == a.cores
    os.sched_setaffinity(0, chosen)
    report["cpu_model"] = next(line.split(":", 1)[1].strip() for line in Path("/proc/cpuinfo").read_text().splitlines() if line.startswith("model name"))

    import numpy as np
    import soundfile as sf
    import torch

    from dicon_serve.pipeline import PipelineConfig
    from dicon_serve.service.engine import AudioWork
    from dicon_serve.service.heat_engine import HeatPipeline, HeatStreamingEngine
    from dicon_serve.service.protocol import Mode
    from dicon_serve.service.real_engine import RealEngineConfig
    from dicon_serve.service.session import Session

    sys.path.insert(0, str(Path(__file__).parent))
    import asrpatch
    import n3patch

    report["torch_version"] = torch.__version__
    audio, rate = sf.read(EIGHT, dtype="float32")
    assert rate == 16000
    audio = np.asarray(audio, dtype=np.float32)

    def build(sessions):
        options = dict(
            prequant_artifact=PREQUANT, require_artifact_hashes=True, threads=a.cores,
            blank_bias=0.5, att_context=[70, 9], diar_mask_mode="hard", min_active_s=1.0,
            diar_threshold=0.5, diar_chunk_len=8, diar_right_context=2, diar_left_context=0,
            diar_fifo_len=a.fifo, diar_spkcache_len=264, diar_spkcache_update_period=a.update,
        )
        # The research-only int8 injection of n3int8.py: the engine's own config
        # stays fp32 so its guard holds; the pipeline carries the candidate.
        pipeline = HeatPipeline(PipelineConfig(**options, quantize_diar=a.diar_int8))
        n3patch.apply(a.arm, pipeline.diarizer.model.encoder)
        report["asr_patch"] = asrpatch.apply(a.asr_arm, pipeline.model)
        return HeatStreamingEngine(
            RealEngineConfig(PipelineConfig(**options), max_sortformer_sessions=max(4, sessions),
                             max_asr_rows=max(16, 4 * sessions)),
            pipeline=pipeline,
        )

    def run(engine, streams, ids):
        for sid in ids:
            engine.open(Session(sid, sid, Mode.MT, 8))
        longest = max(len(s) for s in streams)
        virtual, timeline, events = 0.0, [], {sid: [] for sid in ids}
        cpu = time.process_time()
        for start in range(0, longest, 5120):
            end = min(start + 5120, longest)
            work = [AudioWork(sid, s[start:end], final=end >= len(s)) for sid, s in zip(ids, streams) if start < len(s)]
            t = time.perf_counter()
            with torch.inference_mode():
                result = engine.process(work)
            step = time.perf_counter() - t
            virtual = max(virtual, end / 16000) + step
            timeline.append({"audio_s": end / 16000, "step_s": step, "queue_lag_s": virtual - end / 16000})
            for sid, evs in result.items():
                for e in evs:
                    payload = {k: v for k, v in e.payload.items() if k != "_words"}
                    if e.kind == "partial":
                        payload["lag_s"] = virtual - e.payload["audio_end_s"]
                    if e.kind == "final":
                        payload["n_words"] = len(e.payload["_words"])
                    events[sid].append({"kind": e.kind, "payload": payload})
        for sid in ids:
            assert sum(e["kind"] == "completed" for e in events[sid]) == 1, sid
        return events, timeline, time.process_time() - cpu

    # One engine per process: n3patch patches classes, so each session count
    # would otherwise wrap the previous patch (REPORT-2 §3).
    assert len(a.sessions) == 1, "run one session count per process"
    for n in (a.sessions):
        engine = build(n)
        run(engine, [audio[: 10 * 16000]], ["warmup"])
        events, timeline, cpu_s = run(engine, [audio] * n, [f"s{i}" for i in range(n)])
        q = np.array([x["queue_lag_s"] for x in timeline])
        t = np.array([x["audio_s"] for x in timeline])
        streaming = q[:-1]  # the last step is the shared end-of-stream flush
        compute = sum(x["step_s"] for x in timeline) / t[-1]
        report["runs"].append(dict(
            sessions=n, compute_s_per_audio_s=round(compute, 3), cpu_s=round(cpu_s, 1),
            queue_p50=float(np.percentile(streaming, 50)), queue_p99=float(np.percentile(streaming, 99)),
            queue_max_streaming=float(streaming.max()), end_step_s=float(timeline[-1]["step_s"]),
            slope_s_per_s=float(np.polyfit(t[:-1], streaming, 1)[0]),
            speakers={sid: sorted({e["payload"]["speaker"] for e in evs if e["kind"] == "final"}) for sid, evs in events.items()},
            words={sid: sum(e["payload"]["n_words"] for e in evs if e["kind"] == "final") for sid, evs in events.items()},
            peak_rss_gb=resource.getrusage(resource.RUSAGE_SELF).ru_maxrss / 2**20, timeline=timeline,
        ))
        output.write_text(json.dumps(report, indent=2) + "\n")
        engine.close()
    report["status"] = "passed"
except Exception as exc:
    report.update(error_type=type(exc).__name__, error=str(exc))
    raise
finally:
    ROOT.mkdir(parents=True, exist_ok=True)
    output.write_text(json.dumps(report, indent=2) + "\n")
