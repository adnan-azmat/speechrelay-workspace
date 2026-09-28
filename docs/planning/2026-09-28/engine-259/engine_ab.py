"""#259: screen per-call overhead cuts in the HEAT4 engine (direct, two
sessions in step, no scheduler). Fresh process per arm; the sbatch orders arms
ABBA. Arms:
  base   the committed engine
  bit    + direct int8 linear op call, eval dropout removed (bitwise identical)
  pw     bit + the Conformer's kernel-1 convolutions computed as a linear
         (fp32, same weights; summation order can differ)
Words are hashed per session so the arms can be compared."""
import os
assert os.environ.get('SLURM_JOB_ID'), 'Slurm only'
import argparse, hashlib, json, subprocess, time
from pathlib import Path
p = argparse.ArgumentParser()
p.add_argument('--arm', choices=['base', 'bit', 'pw'], required=True)
p.add_argument('--seconds', type=float, default=60)
a = p.parse_args()
physical = {}
for cpu in sorted(os.sched_getaffinity(0)):
    d = Path(f'/sys/devices/system/cpu/cpu{cpu}/topology')
    physical.setdefault(((d / 'physical_package_id').read_text(), (d / 'core_id').read_text()), cpu)
cpus = list(physical.values())[:16]
assert len(cpus) == 16
os.sched_setaffinity(0, cpus)
import numpy as np
import soundfile as sf
import torch
import torch.nn.functional as F
from dicon_serve.pipeline import PipelineConfig
from dicon_serve.service.engine import AudioWork
from dicon_serve.service.heat_engine import HeatPipeline, HeatStreamingEngine
from dicon_serve.service.protocol import Mode
from dicon_serve.service.real_engine import RealEngineConfig
from dicon_serve.service.session import Session

ROOT = Path('/home3/adnan/exp/engine-259-20260928')
ART = '/home3/adnan/exp/heat4-int8-artifact-20260927/heat4_int8'
wave, rate = sf.read('/home3/adnan/exp/heat4-integration-20260927/eight-120s.wav', dtype='float32')
pcm = np.clip(wave * 32768, -32768, 32767).astype('<i2')
wave = (pcm.astype(np.float32) / 32768)[: int(a.seconds * 16000)]


class DirectQuantLinear(torch.nn.Module):
    def __init__(self, inner):
        super().__init__()
        assert inner._packed_params.dtype == torch.qint8 and inner.version is not None and inner.version >= 4
        self.packed = inner._packed_params._packed_params
        self.op = torch.ops.quantized.linear_dynamic.default

    def forward(self, x):
        return self.op(x, self.packed, True)


class PointwiseAsLinear(torch.nn.Module):
    def __init__(self, conv):
        super().__init__()
        assert conv.kernel_size == (1,) and conv.groups == 1 and conv.stride == (1,) and conv.padding == (0,)
        self.weight = conv.weight.detach()[:, :, 0].contiguous()
        self.bias = None if conv.bias is None else conv.bias.detach()

    def forward(self, x):  # x: (B, C, T)
        return F.linear(x.transpose(1, 2), self.weight, self.bias).transpose(1, 2)


def swap(model, match, make):
    n = 0
    for parent in list(model.modules()):
        for name, child in list(parent.named_children()):
            if match(child):
                setattr(parent, name, make(child)); n += 1
    return n


cfg = PipelineConfig(prequant_artifact=ART, require_artifact_hashes=True, threads=16, blank_bias=.5, att_context=[70, 9],
                     diar_mask_mode='hard', min_active_s=1., diar_threshold=.5, diar_chunk_len=8, diar_right_context=2,
                     diar_left_context=0, diar_fifo_len=192, diar_spkcache_len=264, diar_spkcache_update_period=200)
engine = HeatStreamingEngine(RealEngineConfig(cfg, max_sortformer_sessions=4, max_asr_rows=8), pipeline=HeatPipeline(cfg))
swapped = {}
models = {'asr': engine.asr.model, 'n3': engine.diarizer.model}
if a.arm in ('bit', 'pw'):
    from torch.ao.nn.quantized.dynamic import Linear as QLinear
    for key, m in models.items():
        swapped[f'{key}_qlinear'] = swap(m, lambda c: type(c) is QLinear, DirectQuantLinear)
        swapped[f'{key}_dropout'] = swap(m, lambda c: isinstance(c, torch.nn.Dropout), lambda c: torch.nn.Identity())
if a.arm == 'pw':
    from nemo.collections.asr.parts.submodules.conformer_modules import ConformerConvolution
    n = 0
    for m in engine.asr.model.modules():
        if isinstance(m, ConformerConvolution):
            m.pointwise_conv1 = PointwiseAsLinear(m.pointwise_conv1)
            m.pointwise_conv2 = PointwiseAsLinear(m.pointwise_conv2)
            n += 2
    swapped['asr_pointwise'] = n
engine.warmup()
engine.open(Session('warm', 'warm', Mode.MT, 8))
for s in range(0, 20 * 16000, 5120):
    e = min(s + 5120, 20 * 16000)
    engine.process([AudioWork('warm', wave[s:e], final=e == 20 * 16000)])
ids = ['s0', 's1']
for sid in ids:
    engine.open(Session(sid, sid, Mode.MT, 8))
words = {sid: [] for sid in ids}
d0, e0, c0 = engine.diarizer.wall_s, engine.asr.encoder_wall_s, engine.asr.decoder_wall_s
walls = []
cpu = time.process_time(); t0 = time.perf_counter()
for s in range(0, len(wave), 5120):
    e = min(s + 5120, len(wave))
    t = time.perf_counter()
    result = engine.process([AudioWork(sid, wave[s:e], final=e == len(wave)) for sid in ids])
    walls.append(time.perf_counter() - t)
    for sid, evs in result.items():
        for ev in evs:
            if ev.kind == 'final':
                words[sid].append([ev.payload['speaker'], ev.payload['text']])
total = time.perf_counter() - t0
report = {
    'job': os.environ['SLURM_JOB_ID'], 'arm': a.arm, 'repeat': os.environ.get('REPEAT'), 'seconds': a.seconds,
    'core_revision': subprocess.check_output(['git', 'rev-parse', 'HEAD'], text=True).strip(),
    'cpu_model': next(x.split(':', 1)[1].strip() for x in Path('/proc/cpuinfo').read_text().splitlines() if x.startswith('model name')),
    'swapped': swapped, 'wall_s': total, 'wall_per_stream_s': total / a.seconds, 'cpu_s': time.process_time() - cpu,
    'n3_s': engine.diarizer.wall_s - d0, 'encoder_s': engine.asr.encoder_wall_s - e0, 'decoder_s': engine.asr.decoder_wall_s - c0,
    'words_sha256': {sid: hashlib.sha256(json.dumps(w).encode()).hexdigest() for sid, w in words.items()},
    'words': words,
}
(ROOT / f"engine-{a.arm}-r{report['repeat']}-{report['job']}.json").write_text(json.dumps(report, indent=1) + '\n')
print(a.arm, report['repeat'], {k: report[k] for k in ('wall_per_stream_s', 'n3_s', 'encoder_s', 'decoder_s', 'cpu_s', 'swapped')}, report['words_sha256'], flush=True)
