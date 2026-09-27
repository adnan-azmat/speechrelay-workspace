"""Slurm-only #256 experiment: the served HEAT4 + N3 engine on one GPU.

Research code. dicon_serve is a CPU serving build and PipelineConfig refuses
any other device; this harness constructs the config for the CPU and then
points it at CUDA, so the service code path and its defaults stay unchanged.
The GPU runs the fp32 HEAT4 export (the x86 FBGEMM int8 artifact cannot run
on a GPU) and N3 fp32, optionally under bf16 autocast, with FDDT unfused.

Modes:
  quality     one session per held-out window, scored like session 18's
              quality.py, so its hypotheses can be compared with CPU int8.
  concurrent  N sessions of the eight-speaker 120 s clip in one engine. Every
              320 ms of audio, each session submits its chunk and one engine
              call serves them all (the service's scheduler batches the same
              way). Audio arrives in real time; work queues behind it, so the
              lag is what a real-time client would see from this process.
"""

import argparse
import contextlib
import dataclasses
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
p.add_argument("--mode", choices=["quality", "concurrent"], required=True)
p.add_argument("--dtype", choices=["fp32", "bf16"], default="fp32")
p.add_argument("--sessions", type=int, nargs="+", default=[1])
p.add_argument("--start", type=int, default=0)
p.add_argument("--limit", type=int, default=24)
p.add_argument("--seconds", type=float, default=120.0)
# The CPU comparison runs the served CPU build (pre-quantized int8 ASR, FDDT
# fused, N3 batched) on this many physical cores, with the same lockstep method.
p.add_argument("--cpu-cores", type=int, default=0)
a = p.parse_args()

ROOT = Path("/home3/adnan/exp/gpu-heat4-20260927")
NEMO = "/home3/adnan/exp/DiCoN_refine20260925/artifacts/heat4/heat4.nemo"
PREQUANT = "/home3/adnan/exp/heat4-int8-artifact-20260927/heat4_int8"
EIGHT = "/home3/adnan/exp/heat4-integration-20260927/eight-120s.wav"
tag = f"{a.mode}-{f'cpu{a.cpu_cores}' if a.cpu_cores else a.dtype}-{os.environ['SLURM_JOB_ID']}"
output = ROOT / f"gpu-{tag}.json"
report = {
    "status": "failed",
    "mode": a.mode,
    "dtype": a.dtype,
    "job_id": os.environ["SLURM_JOB_ID"],
    "node": os.uname().nodename,
    "git_revision": subprocess.check_output(["git", "rev-parse", "HEAD"], text=True).strip(),
    "git_diff_sha256": hashlib.sha256(subprocess.check_output(["git", "diff", "HEAD"])).hexdigest(),
    "harness_sha256": hashlib.sha256(Path(__file__).read_bytes()).hexdigest(),
    "runs": [],
}
try:
    import numpy as np
    import soundfile as sf
    import torch

    sys.path.append("/home3/adnan/repos/DiCoNe")
    from dicon.eval.scoring import aggregate, score_session
    from dicon.txt_norm import get_text_norm

    from dicon_serve.pipeline import PipelineConfig
    from dicon_serve.service.engine import AudioWork
    from dicon_serve.service.heat_engine import HeatPipeline, HeatStreamingEngine
    from dicon_serve.service.protocol import Mode
    from dicon_serve.service.real_engine import RealEngineConfig
    from dicon_serve.service.session import Session

    gpu = not a.cpu_cores
    if gpu:
        assert torch.cuda.is_available()
        report.update(gpu=torch.cuda.get_device_name(0),
                      gpu_memory_gb=torch.cuda.get_device_properties(0).total_memory / 2**30)
    else:
        cores = {}
        for cpu in sorted(os.sched_getaffinity(0)):
            d = Path(f"/sys/devices/system/cpu/cpu{cpu}/topology")
            cores.setdefault(((d / "physical_package_id").read_text(), (d / "core_id").read_text()), cpu)
        chosen = list(cores.values())[: a.cpu_cores]
        assert len(chosen) == a.cpu_cores
        os.sched_setaffinity(0, chosen)
        report["cpu_model"] = next(line.split(":", 1)[1].strip() for line in Path("/proc/cpuinfo").read_text().splitlines() if line.startswith("model name"))
    report.update(torch_version=torch.__version__, cuda=torch.version.cuda, cpu_threads=len(os.sched_getaffinity(0)))
    norm = get_text_norm("whisper_nsf")
    cast = (lambda: torch.autocast("cuda", dtype=torch.bfloat16)) if a.dtype == "bf16" else contextlib.nullcontext

    class GpuHeatEngine(HeatStreamingEngine):
        # The serving engine builds the STNO conditioning with torch.from_numpy,
        # a CPU tensor; move it to the model's device before the ASR scheduler
        # checks it. Research only: the service is CPU-only.
        def _prepare_asr_work(self, *args, **kwargs):
            work = super()._prepare_asr_work(*args, **kwargs)
            if work is None:
                return None
            return dataclasses.replace(work, stno=work.stno.to(self.pipeline.cfg.device))

    def build(sessions):
        if not gpu:
            cfg = PipelineConfig(
                prequant_artifact=PREQUANT, require_artifact_hashes=True, threads=a.cpu_cores,
                blank_bias=0.5, att_context=[70, 9], diar_mask_mode="hard", min_active_s=1.0,
                diar_threshold=0.5, diar_chunk_len=8, diar_right_context=2, diar_left_context=0,
                diar_fifo_len=264, diar_spkcache_len=264, diar_spkcache_update_period=222,
            )
            began = time.perf_counter()
            engine = HeatStreamingEngine(
                RealEngineConfig(cfg, max_sortformer_sessions=max(4, sessions), max_asr_rows=max(16, 4 * sessions)),
                pipeline=HeatPipeline(cfg),
            )
            return engine, time.perf_counter() - began
        cfg = PipelineConfig(
            nemo_path=NEMO, threads=len(os.sched_getaffinity(0)), blank_bias=0.5,
            att_context=[70, 9], diar_mask_mode="hard", min_active_s=1.0, diar_threshold=0.5,
            diar_chunk_len=8, diar_right_context=2, diar_left_context=0, diar_fifo_len=264,
            diar_spkcache_len=264, diar_spkcache_update_period=222,
            # FDDT fusion is a CPU speed-up proven equal to the unfused layers;
            # its check builds CPU tensors, so the GPU runs the unfused form.
            fuse_fddt_layers=False,
        )
        # research only (module docstring); "cuda:0", because the batch
        # scheduler compares torch.device values and "cuda" has no index
        cfg.device = "cuda:0"
        began = time.perf_counter()
        pipeline = HeatPipeline(cfg)
        engine = GpuHeatEngine(
            # N3 runs one session per call: with two or more sessions in one
            # batch, torch 2.6's inductor fails to lower N3's compiled
            # flex_attention on CUDA (jobs 15953, 15954). ASR still batches.
            RealEngineConfig(cfg, max_sortformer_sessions=1, max_asr_rows=max(16, 4 * sessions)),
            pipeline=pipeline,
        )
        return engine, time.perf_counter() - began

    def run(engine, streams, ids):
        """Feed every stream in lockstep; return per-session events and the queue timeline."""
        for sid in ids:
            engine.open(Session(sid, sid, Mode.MT, 8))
        longest = max(len(s) for s in streams)
        virtual, timeline, events, published = 0.0, [], {sid: [] for sid in ids}, {}
        if gpu:
            torch.cuda.reset_peak_memory_stats()
        for start in range(0, longest, 5120):
            end = min(start + 5120, longest)
            work = [AudioWork(sid, s[start:end], final=end >= len(s)) for sid, s in zip(ids, streams) if start < len(s)]
            t = time.perf_counter()
            with torch.inference_mode(), cast():
                result = engine.process(work)
            if gpu:
                torch.cuda.synchronize()
            step = time.perf_counter() - t
            virtual = max(virtual, end / 16000) + step
            timeline.append({"audio_s": end / 16000, "step_s": step, "queue_lag_s": virtual - end / 16000})
            for sid, evs in result.items():
                for e in evs:
                    payload = {k: v for k, v in e.payload.items() if k != "_words"}
                    if e.kind == "partial":
                        payload["lag_s"] = virtual - e.payload["audio_end_s"]
                    if e.kind == "final":
                        payload["words"] = [dict(word=w.word, start=w.start, end=w.end) for w in e.payload["_words"]]
                    events[sid].append({"kind": e.kind, "payload": payload})
        for sid in ids:
            assert sum(e["kind"] == "completed" for e in events[sid]) == 1, sid
        # Reported as peak_gpu_gb; on the CPU it is the process's peak RSS.
        peak = torch.cuda.max_memory_allocated() / 2**30 if gpu else resource.getrusage(resource.RUSAGE_SELF).ru_maxrss / 2**20
        return events, timeline, peak

    def lag_summary(timeline, events):
        q = np.array([x["queue_lag_s"] for x in timeline])
        t = np.array([x["audio_s"] for x in timeline])
        partial = np.array([e["payload"]["lag_s"] for evs in events.values() for e in evs if e["kind"] == "partial"] or [np.nan])
        return dict(queue_p50=float(np.percentile(q, 50)), queue_p99=float(np.percentile(q, 99)),
                    queue_max=float(q.max()), queue_last=float(q[-1]),
                    queue_slope_s_per_s=float(np.polyfit(t, q, 1)[0]),
                    partial_lag_p50=float(np.nanpercentile(partial, 50)),
                    partial_lag_p99=float(np.nanpercentile(partial, 99)),
                    step_p50=float(np.percentile([x["step_s"] for x in timeline], 50)),
                    step_max=float(max(x["step_s"] for x in timeline)))

    if a.mode == "quality":
        engine, load_s = build(1)
        report["load_s"] = load_s
        index = json.loads(Path("/home3/adnan/exp/DiCoN_refine20260925/test/index.json").read_text())[a.start : a.limit]
        scored = []
        for item in index:
            audio, rate = sf.read(item["wav"], dtype="float32")
            assert rate == 16000
            audio = np.asarray(audio[: int(item["duration"] * 16000)], dtype=np.float32)
            events, timeline, peak = run(engine, [audio], [item["id"]])
            hyp = [dict(session_id=item["id"], speaker=e["payload"]["speaker"], words=norm(w["word"]),
                        start_time=float(w["start"]), end_time=float(w["end"]))
                   for e in events[item["id"]] if e["kind"] == "final" for w in e["payload"]["words"]]
            ref = [dict(session_id=item["id"], speaker=str(w["speaker"]), words=norm(w["word"]),
                        start_time=float(w["start"]), end_time=float(w["end"])) for w in item["words"]]
            metrics = score_session([s for s in ref if s["words"]], [s for s in hyp if s["words"]])
            scored.append(metrics)
            report["runs"].append(dict(id=item["id"], meeting=item["meeting"], metrics=metrics,
                                       hypotheses=hyp, lag=lag_summary(timeline, events), peak_gpu_gb=peak))
            output.write_text(json.dumps(report, indent=2) + "\n")
        report["summary"] = aggregate(scored)
    else:
        audio, rate = sf.read(EIGHT, dtype="float32")
        assert rate == 16000
        audio = np.asarray(audio[: int(a.seconds * 16000)], dtype=np.float32)
        for n in a.sessions:
            engine, load_s = build(n)
            run(engine, [audio[: 10 * 16000]], ["warmup"])  # CUDA kernels and allocator
            events, timeline, peak = run(engine, [audio] * n, [f"s{i}" for i in range(n)])
            finals = {sid: sorted({e["payload"]["speaker"] for e in evs if e["kind"] == "final"}) for sid, evs in events.items()}
            words = {sid: sum(len(e["payload"]["words"]) for e in evs if e["kind"] == "final") for sid, evs in events.items()}
            report["runs"].append(dict(sessions=n, load_s=load_s, peak_gpu_gb=peak,
                                       lag=lag_summary(timeline, events), speakers_per_session=finals,
                                       words_per_session=words, timeline=timeline))
            output.write_text(json.dumps(report, indent=2) + "\n")
            engine.close()
            del engine
            if gpu:
                torch.cuda.empty_cache()
    report["status"] = "passed"
except Exception as exc:
    report.update(error_type=type(exc).__name__, error=str(exc))
    raise
finally:
    ROOT.mkdir(parents=True, exist_ok=True)
    output.write_text(json.dumps(report, indent=2) + "\n")
