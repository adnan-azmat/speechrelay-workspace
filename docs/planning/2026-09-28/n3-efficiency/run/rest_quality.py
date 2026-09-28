"""Slurm-only N3 efficiency arms under HEAT4 (owner request, 2026-09-28).

Derived from ../../2026-09-27/n3-int8/n3int8.py: the served HEAT4 engine and
pre-quantized ASR, scored on the 24 held-out windows or run on the
eight-speaker clip. Arms change only N3: its attention implementation
(`n3patch.py`), its FIFO length and speaker-cache update period, and
optionally dynamic int8. A 20 s warm-up session runs first for every arm, so a
compile or first-call cost is not charged to the first window. Each row keeps
N3's per-frame probabilities for a frame-by-frame comparison between arms.
"""

import argparse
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
p.add_argument("--diar-int8", action="store_true")
p.add_argument("--arm", default="sdpa")
p.add_argument("--asr-arm", default="control")
p.add_argument("--fifo", type=int, default=264)
p.add_argument("--update", type=int, default=222)
p.add_argument("--cores", type=int, choices=[8, 16], required=True)
p.add_argument("--start", type=int, default=0)
p.add_argument("--limit", type=int, default=8)
p.add_argument("--eight", action="store_true", help="the synthetic eight-speaker 120 s clip")
a = p.parse_args()

ROOT = Path("/home3/adnan/exp/asr-efficiency-20260928")
PREQUANT = "/home3/adnan/exp/heat4-int8-artifact-20260927/heat4_int8"
EIGHT = Path("/home3/adnan/exp/heat4-integration-20260927/eight-120s")
arm = f"asr-{a.asr_arm}-n3-{a.arm}-f{a.fifo}-u{a.update}" + ("-int8" if a.diar_int8 else "")
part = "eight" if a.eight else f"w{a.start}-{a.limit}"
output = ROOT / f"n3-{arm}-c{a.cores}-{part}-{os.environ['SLURM_JOB_ID']}.json"
report = {
    "status": "failed",
    "n3": arm,
    "cores": a.cores,
    "part": part,
    "job_id": os.environ["SLURM_JOB_ID"],
    "node": os.uname().nodename,
    "git_revision": subprocess.check_output(["git", "rev-parse", "HEAD"], text=True).strip(),
    "git_diff_sha256": hashlib.sha256(subprocess.check_output(["git", "diff", "HEAD"])).hexdigest(),
    "harness_sha256": hashlib.sha256(Path(__file__).read_bytes()).hexdigest(),
    "patch_sha256": hashlib.sha256(Path(__file__).with_name("n3patch.py").read_bytes()).hexdigest(),
    "asr_patch_sha256": hashlib.sha256(Path(__file__).with_name("asrpatch.py").read_bytes()).hexdigest(),
    "rows": [],
}
try:
    cores = {}
    for cpu in sorted(os.sched_getaffinity(0)):
        d = Path(f"/sys/devices/system/cpu/cpu{cpu}/topology")
        cores.setdefault(((d / "physical_package_id").read_text(), (d / "core_id").read_text()), cpu)
    chosen = list(cores.values())[: a.cores]
    assert len(chosen) == a.cores, f"only {len(chosen)} physical cores allocated"
    os.sched_setaffinity(0, chosen)
    report["affinity"] = chosen
    report["cpu_model"] = next(
        line.split(":", 1)[1].strip()
        for line in Path("/proc/cpuinfo").read_text().splitlines()
        if line.startswith("model name")
    )

    import numpy as np
    import soundfile as sf
    import torch
    from scipy.optimize import linear_sum_assignment

    sys.path.append("/home3/adnan/repos/DiCoNe")
    from dicon.eval.scoring import aggregate, score_session
    from dicon.txt_norm import get_text_norm

    from dicon_serve.pipeline import PipelineConfig
    from dicon_serve.service.engine import AudioWork
    from dicon_serve.service.heat_engine import HeatPipeline, HeatStreamingEngine
    from dicon_serve.service.protocol import Mode
    from dicon_serve.service.real_engine import RealEngineConfig, RealStreamingEngine
    from dicon_serve.service.session import Session

    report["torch_version"] = torch.__version__
    norm = get_text_norm("whisper_nsf")

    def segment(uid, speaker, word, start, end):
        return dict(session_id=uid, speaker=str(speaker), words=norm(word),
                    start_time=float(start), end_time=float(end))

    rows = []
    if a.eight:
        meta = json.loads(EIGHT.with_suffix(".json").read_text())
        rows.append(dict(id="eight", meeting="eight", wav=str(EIGHT.with_suffix(".wav")),
                         duration=120.0, ref=None, sources=meta["sources"]))
    else:
        index = json.loads(Path("/home3/adnan/exp/DiCoN_refine20260925/test/index.json").read_text())
        for item in index[a.start : a.limit]:
            ref = [segment(item["id"], w["speaker"], w["word"], w["start"], w["end"]) for w in item["words"]]
            rows.append(dict(id=item["id"], meeting=item["meeting"], wav=item["wav"],
                             duration=item["duration"], ref=ref))
    report["data"] = [{k: v for k, v in r.items() if k not in ("ref", "sources")} for r in rows]

    options = dict(
        threads=a.cores, blank_bias=0.5, att_context=[70, 9], diar_mask_mode="hard",
        min_active_s=1.0, diar_threshold=0.5, diar_chunk_len=8, diar_right_context=2,
        diar_left_context=0, diar_fifo_len=a.fifo, diar_spkcache_len=264,
        diar_spkcache_update_period=a.update, prequant_artifact=PREQUANT, require_artifact_hashes=True,
    )
    served = PipelineConfig(**options, quantize_diar=False)
    pipeline = HeatPipeline(PipelineConfig(**options, quantize_diar=a.diar_int8))
    sys.path.insert(0, str(Path(__file__).parent))
    import n3patch

    n3patch.apply(a.arm, pipeline.diarizer.model.encoder)
    import asrpatch

    report["asr_patch"] = asrpatch.apply(a.asr_arm, pipeline.model)
    modules = pipeline.diarizer.model.sortformer_modules
    report["n3_loaded"] = dict(fifo_len=modules.fifo_len, spkcache_len=modules.spkcache_len,
                               update_period=modules.spkcache_update_period, chunk_len=modules.chunk_len,
                               right_context=modules.chunk_right_context)
    report["diar_quant_report"] = (
        {k: v for k, v in pipeline.diar_quant_report.items() if isinstance(v, (int, float, str))}
        if pipeline.diar_quant_report else None
    )

    class Probe(HeatStreamingEngine):
        def _on_probabilities(self, state, begin, probs, events):
            self.trace.extend(probs.tolist())
            return super()._on_probabilities(state, begin, probs, events)

    eng = Probe(RealEngineConfig(served), pipeline=pipeline)
    report["config"] = dataclasses.asdict(pipeline.cfg)
    report["metadata"] = eng.metadata()
    report["load_asr_s"] = pipeline.load_asr_s
    report["load_diar_s"] = pipeline.load_diar_s
    report["rss_after_load_gb"] = pipeline.rss_after_load_gb

    warm, _ = sf.read(rows[0]["wav"], dtype="float32")
    warm = np.asarray(warm[: 20 * 16000], dtype=np.float32)
    eng.trace = []
    eng.open(Session("warmup", "warmup", Mode.MT, 8))
    for start in range(0, len(warm), 5120):
        eng.process([AudioWork("warmup", warm[start : start + 5120], final=start + 5120 >= len(warm))])
    for row in rows:
        audio, rate = sf.read(row["wav"], dtype="float32")
        assert rate == 16000
        audio = np.asarray(audio[: int(row["duration"] * 16000)], dtype=np.float32)
        eng.trace = []
        eng.diarizer.step_times.clear()
        eng.asr.step_times.clear()
        hyp, published, timeline, events, virtual = [], {}, [], [], 0.0
        eng.open(Session(row["id"], row["id"], Mode.MT, 8))
        start_wall, cpu = time.perf_counter(), time.process_time()
        for start in range(0, len(audio), 5120):
            end = min(start + 5120, len(audio))
            t = time.perf_counter()
            result = eng.process([AudioWork(row["id"], audio[start:end], final=end == len(audio))])[row["id"]]
            step = time.perf_counter() - t
            # A real-time client: audio arrives at audio_end, work queues behind.
            virtual = max(virtual, end / 16000) + step
            timeline.append({"audio_s": end / 16000, "step_s": step, "queue_lag_s": virtual - end / 16000})
            for event in result:
                if event.kind == "partial":
                    published.setdefault(event.payload["speaker"], []).extend([virtual] * len(event.payload["appended"]))
                if event.kind == "final":
                    pub = published.get(event.payload["speaker"], [])
                    for i, w in enumerate(event.payload["_words"]):
                        hyp.append({**segment(row["id"], event.payload["speaker"], w.word, w.start, w.end),
                                    "committed_at": pub[i] if i < len(pub) else virtual})
                events.append({"kind": event.kind, "payload": {k: v for k, v in event.payload.items() if k != "_words"}})
        wall, cpu = time.perf_counter() - start_wall, time.process_time() - cpu
        assert sum(e["kind"] == "completed" for e in events) == 1
        lags = np.array([x["queue_lag_s"] for x in timeline])
        diar_steps = [s for _, s in eng.diarizer.step_times]
        measured = dict(
            id=row["id"], meeting=row["meeting"], wall_s=wall, cpu_s=cpu,
            rtf=wall / (len(audio) / 16000), audio_seconds=len(audio) / 16000,
            max_rss_kib=resource.getrusage(resource.RUSAGE_SELF).ru_maxrss,
            diar_step_s=diar_steps, diar_wall_s=float(sum(diar_steps)),
            asr_encoder_wall_s=float(sum(s for _, s in eng.asr.step_times)),
            lag=dict(p50=float(np.percentile(lags, 50)), p99=float(np.percentile(lags, 99)),
                     max=float(lags.max()), last=float(lags[-1])),
            engine_metrics=RealStreamingEngine.metrics(eng),
            hypotheses=hyp, timeline=timeline, events=events,
            n3_probabilities=np.round(np.array(eng.trace), 6).tolist(),
        )
        if row["ref"] is not None:
            ref = [s for s in row["ref"] if s["words"]]
            clean = [{k: v for k, v in s.items() if k != "committed_at"} for s in hyp if s["words"]]
            measured["metrics"] = score_session(ref, clean)
            # DER proxy exactly as session 18: 80 ms word-alignment activity,
            # zero collar, overlap included, optimal global speaker mapping.
            probs = np.array(eng.trace)
            activity = probs >= 0.5
            speakers = sorted({s["speaker"] for s in ref})
            oracle = np.zeros((len(probs), len(speakers)))
            for s in ref:
                oracle[max(0, int(s["start_time"] / 0.08)) : min(len(probs), int(np.ceil(s["end_time"] / 0.08))), speakers.index(s["speaker"])] = 1
            overlap = oracle.T @ activity
            rr, cc = linear_sum_assignment(-overlap)
            best = overlap[rr, cc].sum()
            rc, hc = oracle.sum(1), activity.sum(1)
            miss, fa = np.maximum(rc - hc, 0).sum(), np.maximum(hc - rc, 0).sum()
            conf = np.minimum(rc, hc).sum() - best
            measured["der"] = dict(miss=float(miss), false_alarm=float(fa), confusion=float(conf),
                                   reference=float(rc.sum()), der=float((miss + fa + conf) / max(rc.sum(), 1)))
            # Exact-word greedy matches inside the DER-optimal mapping: a
            # diagnostic commit delay, not an alignment latency for wrong words.
            delays = []
            for ri, ci in zip(rr, cc):
                reference = sorted((s for s in ref if s["speaker"] == speakers[ri]), key=lambda s: s["start_time"])
                pred = sorted((s for s in hyp if s["speaker"] == f"speaker_{ci}"), key=lambda s: s["start_time"])
                pos = 0
                for h in pred:
                    match = next((j for j in range(pos, len(reference)) if reference[j]["words"] == h["words"] and abs(reference[j]["end_time"] - h["end_time"]) <= 5), None)
                    if match is not None:
                        delays.append(h["committed_at"] - reference[match]["end_time"])
                        pos = match + 1
            measured["matched_word_delay_s"] = delays
        else:
            # Identities on the eight-speaker clip: a committed word belongs to
            # the source voices whose utterance spans its midpoint; Hungarian
            # mapping of voices to published speakers, a voice counts as
            # recovered when its mapped speaker holds at least ten of its words.
            voices = sorted({s["speaker"] for s in row["sources"]})
            labels = sorted({h["speaker"] for h in hyp if h["speaker"] != "unknown"})
            m = np.zeros((len(voices), max(len(labels), 1)))
            for h in hyp:
                if h["speaker"] == "unknown":
                    continue
                mid = (h["start_time"] + h["end_time"]) / 2
                for s in row["sources"]:
                    if s["start_s"] <= mid < s["end_s"]:
                        m[voices.index(s["speaker"]), labels.index(h["speaker"])] += 1
            rr, cc = linear_sum_assignment(-m)
            measured["identities"] = dict(
                voices=voices, labels=labels, matrix=m.tolist(),
                published_speakers=len(labels),
                unknown_words=sum(h["speaker"] == "unknown" for h in hyp),
                recovered=int(sum(m[r, c] >= 10 for r, c in zip(rr, cc))),
            )
        report["rows"].append(measured)
        output.write_text(json.dumps(report, indent=2) + "\n")
    eng.close()
    scored = [r["metrics"] for r in report["rows"] if "metrics" in r]
    if scored:
        report["summary"] = aggregate(scored)
    report["poscache"] = asrpatch.cache_stats(pipeline.model)
    report["status"] = "passed"
except Exception as exc:
    report.update(error_type=type(exc).__name__, error=str(exc))
    raise
finally:
    ROOT.mkdir(parents=True, exist_ok=True)
    output.write_text(json.dumps(report, indent=2) + "\n")
