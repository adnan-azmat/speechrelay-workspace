"""#259: where the served HEAT4 pipeline's CPU time goes (one session, 60 s of
the eight-speaker clip, 16 physical cores, torch.profiler). Profiled timings
are for ranking operators only; they are not acceptance numbers."""
import json
import os
from pathlib import Path

assert os.environ.get("SLURM_JOB_ID")
cores = {}
for cpu in sorted(os.sched_getaffinity(0)):
    d = Path(f"/sys/devices/system/cpu/cpu{cpu}/topology")
    cores.setdefault(((d / "physical_package_id").read_text(), (d / "core_id").read_text()), cpu)
os.sched_setaffinity(0, list(cores.values())[:16])

import soundfile as sf
import torch
from torch.profiler import ProfilerActivity, profile, record_function

from dicon_serve.pipeline import PipelineConfig
from dicon_serve.service.engine import AudioWork
from dicon_serve.service.heat_engine import HeatPipeline, HeatStreamingEngine
from dicon_serve.service.protocol import Mode
from dicon_serve.service.real_engine import RealEngineConfig
from dicon_serve.service.session import Session

cfg = PipelineConfig(
    prequant_artifact="/home3/adnan/exp/heat4-int8-artifact-20260927/heat4_int8", require_artifact_hashes=True,
    threads=16, blank_bias=0.5, diar_mask_mode="hard", diar_fifo_len=192, diar_spkcache_update_period=200,
)
engine = HeatStreamingEngine(RealEngineConfig(cfg), pipeline=HeatPipeline(cfg))
audio, rate = sf.read("/home3/adnan/exp/heat4-integration-20260927/eight-120s.wav", dtype="float32")
audio = audio[: 60 * 16000]


def run(sid):
    engine.open(Session(sid, sid, Mode.MT, 8))
    for start in range(0, len(audio), 5120):
        end = min(start + 5120, len(audio))
        engine.process([AudioWork(sid, audio[start:end], final=end == len(audio))])


run("warm")
with profile(activities=[ProfilerActivity.CPU]) as prof:
    with record_function("session"):
        run("measured")
rows = []
for e in sorted(prof.key_averages(), key=lambda e: e.self_cpu_time_total, reverse=True)[:30]:
    rows.append({"op": e.key, "self_cpu_ms": round(e.self_cpu_time_total / 1000, 1), "calls": e.count})
total = sum(e.self_cpu_time_total for e in prof.key_averages()) / 1000
out = Path("/home3/adnan/exp/scheduler-259-20260928") / f"profile-{os.environ['SLURM_JOB_ID']}.json"
out.write_text(json.dumps({"total_self_cpu_ms": round(total, 1), "top": rows}, indent=2) + "\n")
print(prof.key_averages().table(sort_by="self_cpu_time_total", row_limit=30))
