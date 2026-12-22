"""#279 (copy of #274's held-274/replay.py, plus `dropped`: pieces the
idle close's new rule drops). #274: replay a clip through the HEAT4 engine offline and measure, per
published word, how long after the word ends it is published (the partial's
audio_end_s minus the word's end, both session time). Arms set the ASR
scheduler's idle_close_frames: `base` leaves it off (the committed engine
before #274), `idle<N>` closes an open word after N decoded frames (0.08 s
each) with no new piece. Also records, in every arm, the gaps between
consecutive pieces of one word, which bound a safe N, and each speaker's
final text, so arms can be compared word for word.

    replay.py --arm base|idle<N> --wav <clip.wav> --out <report.json>
"""
import os
assert os.environ.get("SLURM_JOB_ID"), "Slurm only"
import argparse, json, subprocess, time
from pathlib import Path

p = argparse.ArgumentParser()
p.add_argument("--arm", required=True)
p.add_argument("--wav", required=True)
p.add_argument("--out", required=True)
a = p.parse_args()
physical = {}
for cpu in sorted(os.sched_getaffinity(0)):
    d = Path(f"/sys/devices/system/cpu/cpu{cpu}/topology")
    physical.setdefault(((d / "physical_package_id").read_text(), (d / "core_id").read_text()), cpu)
cpus = list(physical.values())[:8]
os.sched_setaffinity(0, cpus)
import numpy as np
import soundfile as sf
from dicon_serve.pipeline import PipelineConfig
from dicon_serve.service.engine import AudioWork
from dicon_serve.service.heat_engine import HeatPipeline, HeatStreamingEngine
from dicon_serve.service.protocol import Mode
from dicon_serve.service.real_engine import RealEngineConfig
from dicon_serve.service.session import Session
from dicon_serve.streaming import events as word_events

ART = "/home3/adnan/exp/heat4-int8-artifact-20260927/heat4_int8"
wave, rate = sf.read(a.wav, dtype="float32")
assert rate == 16000 and wave.ndim == 1
pcm = np.clip(wave * 32768, -32768, 32767).astype("<i2")
wave = pcm.astype(np.float32) / 32768

gaps = []  # frames between consecutive pieces of one word
real_add = word_events.WordAssembler.add


def add(self, piece, global_frame, emitted_at):
    if self._frames and not piece.startswith("▁"):
        gaps.append(global_frame - self._frames[-1])
    return real_add(self, piece, global_frame, emitted_at)


word_events.WordAssembler.add = add
dropped = []  # (piece, frame): a word's piece arriving after its idle close (#279)
patched_add = word_events.WordAssembler.add


def add_counting(self, piece, global_frame, emitted_at):
    if getattr(self, "_idle_closed", False) and not piece.startswith("▁"):
        dropped.append((piece, global_frame))
    return patched_add(self, piece, global_frame, emitted_at)


word_events.WordAssembler.add = add_counting
fragments = []  # a word that began without a word-start piece
real_close = word_events.WordAssembler._close_word


def close(self, emitted_at):
    if self._pieces and not self._pieces[0].startswith("▁"):
        fragments.append("".join(self._pieces))
    return real_close(self, emitted_at)


word_events.WordAssembler._close_word = close

# The served HEAT4 configuration (8 threads per worker, #259).
cfg = PipelineConfig(prequant_artifact=ART, require_artifact_hashes=True, threads=8, blank_bias=.5,
                     att_context=[70, 9], diar_mask_mode="hard", min_active_s=1., diar_threshold=.5,
                     diar_chunk_len=8, diar_right_context=2, diar_left_context=0, diar_fifo_len=192,
                     diar_spkcache_len=264, diar_spkcache_update_period=200)
engine = HeatStreamingEngine(RealEngineConfig(cfg, max_sortformer_sessions=4, max_asr_rows=8),
                             pipeline=HeatPipeline(cfg))
committed_default = engine.asr.idle_close_frames
engine.asr.idle_close_frames = None if a.arm == "base" else int(a.arm.removeprefix("idle"))
engine.warmup()
gaps.clear(); fragments.clear(); dropped.clear()
engine.open(Session("s", "s", Mode.MT, 8))
published, finals = [], {}
t0 = time.perf_counter()
chunk = 5120
for s in range(0, len(wave), chunk):
    e = min(s + chunk, len(wave))
    for ev in engine.process([AudioWork("s", wave[s:e], final=e == len(wave))]).get("s", []):
        if ev.kind == "partial":
            for word, (start, end) in zip(ev.payload["appended"], ev.payload["_word_times"]):
                published.append({"speaker": ev.payload["speaker"], "word": word, "start": round(start, 3),
                                  "end": round(end, 3), "audio_end_s": round(ev.payload["audio_end_s"], 3),
                                  "lag_s": round(ev.payload["audio_end_s"] - end, 3)})
        elif ev.kind == "final":
            finals[ev.payload["speaker"]] = ev.payload["text"]
lags = sorted(w["lag_s"] for w in published)
report = {
    "job": os.environ["SLURM_JOB_ID"], "arm": a.arm, "wav": a.wav, "committed_default": committed_default,
    "core_revision": subprocess.check_output(["git", "rev-parse", "HEAD"], text=True).strip(),
    "core_dirty": bool(subprocess.check_output(["git", "status", "--porcelain", "--", "dicon_serve"], text=True).strip()),
    "wall_s": round(time.perf_counter() - t0, 1), "audio_s": round(len(wave) / 16000, 3),
    "words": len(published), "lag_max_s": lags[-1] if lags else None,
    "lag_p50_s": lags[len(lags) // 2] if lags else None,
    "late_over_3s": [w for w in published if w["lag_s"] > 3.0],
    "piece_gap_frames_max": max(gaps, default=None),
    "piece_gap_frames_hist": {str(g): gaps.count(g) for g in sorted(set(gaps))},
    "fragments": fragments, "dropped": dropped, "finals": finals, "published": published,
}
Path(a.out).write_text(json.dumps(report, indent=1) + "\n")
print(a.arm, a.wav, {k: report[k] for k in ("words", "lag_max_s", "lag_p50_s", "piece_gap_frames_max", "wall_s")},
      "late>3s:", len(report["late_over_3s"]), "fragments:", fragments, "dropped:", dropped, flush=True)
