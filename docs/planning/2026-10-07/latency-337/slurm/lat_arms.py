"""Slurm-only latency arms for #337 (owner request, 2026-10-07).

Derived from ../../../2026-09-28/n3-efficiency/run/rest_quality.py: the served
HEAT4 engine and pre-quantized int8 ASR from the current dicon_serve checkout
(its N3 dense attention and ASR fast paths are in the code now, so no patches),
scored on the 24 held-out 60 s windows. Each arm changes only the N3 cadence
(chunk:lookahead), the ASR attention context and the client frame size. All
arms of one job run on the same node and cores, so they compare pairwise.

A real-time client is simulated: a frame arrives when its audio has been
spoken, and the engine's work queues behind it. `queue_lag` is how far the
engine's finish time trails the audio; a rising lag means it cannot keep up.
"""

import argparse
import dataclasses
import gc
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
p.add_argument("--cores", type=int, choices=[8, 16], required=True)
p.add_argument("--start", type=int, default=0)
p.add_argument("--limit", type=int, default=8)
p.add_argument(
    "--arms",
    default="8:2/70,9/320,3:1/70,1/320,6:2/70,6/320,1:0/70,0/320,1:0/70,0/80",
    help="n3_chunk:n3_right/asr_left,asr_right/frame_ms entries joined by commas",
)
a = p.parse_args()

# "8:2/70,9/320,3:1/70,1/320" -> [("8:2","70,9","320"), ...]
parts = a.arms.split(",")
ARMS = []
for i in range(0, len(parts), 2):
    n3, asr_left = parts[i].split("/")
    asr_right, frame, *hold = parts[i + 1].split("/")
    ARMS.append((n3, f"{asr_left},{asr_right}", int(frame), hold[0] if hold else "preroll"))

OUT = Path(__file__).resolve().parent.parent / "slurm-results"
PREQUANT = "/home3/adnan/exp/heat4-int8-artifact-20260927/heat4_int8"
CORE = Path("/home3/adnan/repos/SpeechRelay/dicon_serve")
job = os.environ["SLURM_JOB_ID"]
output = OUT / f"arms-c{a.cores}-w{a.start}-{a.limit}-{job}.json"
report = {
    "status": "failed",
    "cores": a.cores,
    "windows": [a.start, a.limit],
    "job_id": job,
    "node": os.uname().nodename,
    "core_revision": subprocess.check_output(["git", "-C", str(CORE), "rev-parse", "HEAD"], text=True).strip(),
    "core_diff_sha256": hashlib.sha256(subprocess.check_output(["git", "-C", str(CORE), "diff", "HEAD"])).hexdigest(),
    "harness_sha256": hashlib.sha256(Path(__file__).read_bytes()).hexdigest(),
    "arms": [],
}


def save():
    OUT.mkdir(parents=True, exist_ok=True)
    output.write_text(json.dumps(report, indent=2) + "\n")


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
        return dict(
            session_id=uid, speaker=str(speaker), words=norm(word), start_time=float(start), end_time=float(end)
        )

    index = json.loads(Path("/home3/adnan/exp/DiCoN_refine20260925/test/index.json").read_text())
    rows = []
    for item in index[a.start : a.limit]:
        ref = [segment(item["id"], w["speaker"], w["word"], w["start"], w["end"]) for w in item["words"]]
        rows.append(dict(id=item["id"], meeting=item["meeting"], wav=item["wav"], duration=item["duration"], ref=ref))
    report["data"] = [{k: v for k, v in r.items() if k != "ref"} for r in rows]

    class Probe(HeatStreamingEngine):
        hold = "preroll"

        def _on_probabilities(self, state, begin, probs, events):
            self.trace.extend(probs.tolist())
            return super()._on_probabilities(state, begin, probs, events)

        def _flush_committed(self, state, events, final=False):
            if self.hold == "preroll" or final:
                return super()._flush_committed(state, events, final)
            # Candidate rule (#337): a stream opened later replays the last
            # slot_preroll_frames of audio, but only the frames it carried speech
            # in can yield words. Hold publication back only to the first such
            # frame on a stream that has no row yet, instead of always 2 s.
            heat = self.heat[state.session_id]
            end = state.probabilities.end
            begin = max(state.probabilities.start, heat.owners.start, end - self.config.slot_preroll_frames)
            floor = end
            window = heat.owners.slice(begin, min(end, heat.owners.end))
            for stream in range(self.streams):
                if stream in state.rows:
                    continue
                active = np.flatnonzero(window[:, stream] >= 0)
                if active.size:
                    floor = min(floor, begin + int(active[0]))
            # The parent computes end - slot_preroll_frames; present it the floor.
            served = self.config.slot_preroll_frames
            object.__setattr__(self.config, "slot_preroll_frames", end - floor)
            try:
                return super()._flush_committed(state, events, final)
            finally:
                object.__setattr__(self.config, "slot_preroll_frames", served)

    for n3, asr, frame_ms, hold in ARMS:
        chunk, right = (int(x) for x in n3.split(":"))
        att = [int(x) for x in asr.split(",")]
        fifo = 192
        options = dict(
            threads=a.cores, blank_bias=0.5, att_context=att, diar_mask_mode="hard",
            min_active_s=1.0, diar_threshold=0.5, diar_chunk_len=chunk, diar_right_context=right,
            diar_left_context=0, diar_fifo_len=fifo, diar_spkcache_len=264,
            # The served clamp: chunk <= update <= fifo + chunk, at most 200.
            diar_spkcache_update_period=min(200, fifo + chunk),
            prequant_artifact=PREQUANT, require_artifact_hashes=True, quantize_diar=False,
        )
        arm = dict(name=f"n3 {n3} / asr [{asr}] / frame {frame_ms} ms / hold {hold}", n3=n3, asr=att,
                   frame_ms=frame_ms, hold=hold, rows=[])
        report["arms"].append(arm)
        try:
            served = PipelineConfig(**options)
            pipeline = HeatPipeline(PipelineConfig(**options))
            modules = pipeline.diarizer.model.sortformer_modules
            arm["n3_loaded"] = dict(
                fifo_len=modules.fifo_len, spkcache_len=modules.spkcache_len,
                update_period=modules.spkcache_update_period, chunk_len=modules.chunk_len,
                right_context=modules.chunk_right_context,
            )
            eng = Probe(RealEngineConfig(served), pipeline=pipeline)
            eng.hold = hold
            arm["config"] = dataclasses.asdict(pipeline.cfg)
            step = int(frame_ms * 16)

            warm, _ = sf.read(rows[0]["wav"], dtype="float32")
            warm = np.asarray(warm[: 20 * 16000], dtype=np.float32)
            eng.trace = []
            eng.open(Session("warmup", "warmup", Mode.MT, 8))
            for s in range(0, len(warm), step):
                eng.process([AudioWork("warmup", warm[s : s + step], final=s + step >= len(warm))])

            for row in rows:
                audio, rate = sf.read(row["wav"], dtype="float32")
                assert rate == 16000
                audio = np.asarray(audio[: int(row["duration"] * 16000)], dtype=np.float32)
                eng.trace = []
                eng.diarizer.step_times.clear()
                eng.asr.step_times.clear()
                hyp, published, timeline, virtual = [], {}, [], 0.0
                completed = 0
                eng.open(Session(row["id"], row["id"], Mode.MT, 8))
                start_wall, cpu = time.perf_counter(), time.process_time()
                for s in range(0, len(audio), step):
                    e = min(s + step, len(audio))
                    t = time.perf_counter()
                    result = eng.process([AudioWork(row["id"], audio[s:e], final=e == len(audio))])[row["id"]]
                    took = time.perf_counter() - t
                    # A real-time client: audio arrives at its end time, work queues behind.
                    virtual = max(virtual, e / 16000) + took
                    timeline.append((e / 16000, virtual - e / 16000))
                    for event in result:
                        if event.kind == "partial":
                            published.setdefault(event.payload["speaker"], []).extend(
                                [virtual] * len(event.payload["appended"])
                            )
                        if event.kind == "final":
                            pub = published.get(event.payload["speaker"], [])
                            for i, w in enumerate(event.payload["_words"]):
                                hyp.append(
                                    {
                                        **segment(row["id"], event.payload["speaker"], w.word, w.start, w.end),
                                        "committed_at": pub[i] if i < len(pub) else virtual,
                                    }
                                )
                        completed += event.kind == "completed"
                wall, cpu = time.perf_counter() - start_wall, time.process_time() - cpu
                assert completed == 1
                secs = len(audio) / 16000
                lags = np.array([x[1] for x in timeline])
                times = np.array([x[0] for x in timeline])
                late = times >= 30
                slope = float(np.polyfit(times[late], lags[late], 1)[0]) if late.sum() > 2 else None
                diar_wall = float(sum(st for _, st in eng.diarizer.step_times))
                asr_wall = float(sum(st for _, st in eng.asr.step_times))
                measured = dict(
                    id=row["id"], meeting=row["meeting"], audio_seconds=secs, wall_s=wall, cpu_s=cpu,
                    rtf=wall / secs, n3_rtf=diar_wall / secs, asr_encoder_rtf=asr_wall / secs,
                    max_rss_kib=resource.getrusage(resource.RUSAGE_SELF).ru_maxrss,
                    lag=dict(p50=float(np.percentile(lags, 50)), p99=float(np.percentile(lags, 99)),
                             max=float(lags.max()), last=float(lags[-1]), slope_after_30s=slope),
                    engine_metrics=RealStreamingEngine.metrics(eng),
                )
                ref = [x for x in row["ref"] if x["words"]]
                clean = [{k: v for k, v in x.items() if k != "committed_at"} for x in hyp if x["words"]]
                measured["metrics"] = score_session(ref, clean)
                # DER proxy as session 18: 80 ms word-alignment activity, zero
                # collar, overlap included, optimal global speaker mapping.
                probs = np.array(eng.trace)
                activity = probs >= 0.5
                speakers = sorted({x["speaker"] for x in ref})
                oracle = np.zeros((len(probs), len(speakers)))
                for x in ref:
                    oracle[
                        max(0, int(x["start_time"] / 0.08)) : min(len(probs), int(np.ceil(x["end_time"] / 0.08))),
                        speakers.index(x["speaker"]),
                    ] = 1
                overlap = oracle.T @ activity
                rr, cc = linear_sum_assignment(-overlap)
                best = overlap[rr, cc].sum()
                rc, hc = oracle.sum(1), activity.sum(1)
                miss, fa = np.maximum(rc - hc, 0).sum(), np.maximum(hc - rc, 0).sum()
                conf = np.minimum(rc, hc).sum() - best
                measured["der"] = dict(
                    miss=float(miss), false_alarm=float(fa), confusion=float(conf),
                    reference=float(rc.sum()), der=float((miss + fa + conf) / max(rc.sum(), 1)),
                )
                # Commit delay of exactly matched words: the engine's publish time
                # (simulated wall clock) minus the word's reference end.
                delays = []
                for ri, ci in zip(rr, cc):
                    reference = sorted((x for x in ref if x["speaker"] == speakers[ri]), key=lambda x: x["start_time"])
                    pred = sorted((x for x in hyp if x["speaker"] == f"speaker_{ci}"), key=lambda x: x["start_time"])
                    pos = 0
                    for h in pred:
                        match = next(
                            (j for j in range(pos, len(reference))
                             if reference[j]["words"] == h["words"] and abs(reference[j]["end_time"] - h["end_time"]) <= 5),
                            None,
                        )
                        if match is not None:
                            delays.append(h["committed_at"] - reference[match]["end_time"])
                            pos = match + 1
                measured["matched_word_delay_s"] = delays
                measured["hypotheses"] = hyp
                arm["rows"].append(measured)
                save()
            eng.close()
            arm["summary"] = aggregate([r["metrics"] for r in arm["rows"]])
            arm["status"] = "passed"
        except Exception as exc:
            arm.update(status="failed", error_type=type(exc).__name__, error=str(exc)[:2000])
        finally:
            eng = pipeline = None
            gc.collect()
            save()
    report["status"] = "passed"
except Exception as exc:
    report.update(error_type=type(exc).__name__, error=str(exc)[:2000])
    raise
finally:
    save()
