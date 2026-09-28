"""#259: which Python functions own the engine's non-operator CPU time (one
session, 60 s of the eight-speaker clip, 16 physical cores, cProfile). cProfile
inflates Python-heavy code, so the ranking guides the cuts; unprofiled A/B
runs judge them."""
import cProfile
import json
import os
import pstats
import sys
from pathlib import Path

assert os.environ.get("SLURM_JOB_ID")
cores = {}
for cpu in sorted(os.sched_getaffinity(0)):
    d = Path(f"/sys/devices/system/cpu/cpu{cpu}/topology")
    cores.setdefault(((d / "physical_package_id").read_text(), (d / "core_id").read_text()), cpu)
os.sched_setaffinity(0, list(cores.values())[:16])

import soundfile as sf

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
seconds = int(sys.argv[1]) if len(sys.argv) > 1 else 60
audio = audio[: seconds * 16000]


def run(sid):
    engine.open(Session(sid, sid, Mode.MT, 8))
    for start in range(0, len(audio), 5120):
        end = min(start + 5120, len(audio))
        engine.process([AudioWork(sid, audio[start:end], final=end == len(audio))])


run("warm")
prof = cProfile.Profile()
prof.enable()
run("measured")
prof.disable()
out = Path("/home3/adnan/exp/engine-259-20260928")
job = os.environ["SLURM_JOB_ID"]
prof.dump_stats(out / f"python-{job}.prof")
stats = pstats.Stats(prof)
rows = []
for (path, line, name), (cc, nc, tt, ct, _) in stats.stats.items():
    rows.append({"fn": f"{Path(path).name}:{line}:{name}", "calls": nc, "tottime_s": round(tt, 3), "cumtime_s": round(ct, 3)})
top_tot = sorted(rows, key=lambda r: r["tottime_s"], reverse=True)[:60]
top_cum = sorted(rows, key=lambda r: r["cumtime_s"], reverse=True)[:80]
(out / f"python-{job}.json").write_text(json.dumps({"seconds": seconds, "by_tottime": top_tot, "by_cumtime": top_cum}, indent=1) + "\n")
stats.sort_stats("tottime").print_stats(40)
stats.sort_stats("cumulative").print_stats(60)
