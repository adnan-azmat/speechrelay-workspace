"""Slurm-only: replay captured live HEAT4 label-loop inputs, CPU exit ablation."""
import os
assert os.environ.get('SLURM_JOB_ID')
import copy, inspect, json, textwrap, time
from pathlib import Path
physical={}
for cpu in sorted(os.sched_getaffinity(0)):
 d=Path(f'/sys/devices/system/cpu/cpu{cpu}/topology')
 physical.setdefault(((d/'physical_package_id').read_text(),(d/'core_id').read_text()),cpu)
cpus=list(physical.values())[:16];assert len(cpus)==16;os.sched_setaffinity(0,cpus)
import numpy as np
import soundfile as sf
import torch
from dicon_serve.pipeline import PipelineConfig
from dicon_serve.service.heat_engine import HeatPipeline,HeatStreamingEngine
from dicon_serve.service.real_engine import RealEngineConfig
from dicon_serve.service.protocol import Mode
from dicon_serve.service.session import Session
from dicon_serve.service.engine import AudioWork
from nemo.collections.asr.parts.submodules.transducer_decoding.rnnt_label_looping import GreedyBatchedRNNTLabelLoopingComputer
from nemo.collections.asr.parts.utils.rnnt_utils import batched_hyps_to_hypotheses
root=Path('/home3/adnan/exp/astra-review3-20260928')
report={'status':'failed','job':os.environ['SLURM_JOB_ID'],'affinity':cpus,'core_revision':'952b860','cpu_model':next(x.split(':',1)[1].strip() for x in Path('/proc/cpuinfo').read_text().splitlines() if x.startswith('model name'))}
try:
 cfg=PipelineConfig(prequant_artifact='/home3/adnan/exp/heat4-int8-artifact-20260927/heat4_int8',require_artifact_hashes=True,threads=16,blank_bias=.5,att_context=[70,9],diar_fifo_len=192,diar_spkcache_update_period=200)
 engine=HeatStreamingEngine(RealEngineConfig(cfg),pipeline=HeatPipeline(cfg))
 engine.warmup()
 original=GreedyBatchedRNNTLabelLoopingComputer.torch_impl
 captured=[]
 def capture(self,*args,**kwargs):
  if len(captured)<240:captured.append((self,copy.deepcopy(args),copy.deepcopy(kwargs)))
  return original(self,*args,**kwargs)
 GreedyBatchedRNNTLabelLoopingComputer.torch_impl=capture
 wave,rate=sf.read('/home3/adnan/exp/heat4-integration-20260927/eight-120s.wav',dtype='float32');assert rate==16000
 wave=wave[:60*16000]
 engine.open(Session('capture','capture',Mode.MT,8))
 for i in range(0,len(wave),5120):engine.process([AudioWork('capture',wave[i:i+5120],final=i+5120>=len(wave))])
 GreedyBatchedRNNTLabelLoopingComputer.torch_impl=original
 source=textwrap.dedent(inspect.getsource(original))
 needle='        # stage 3: get decoder (prediction network) output with found labels'
 assert source.count(needle)==1
 patched_source=source.replace(needle,'        if not bool(active_mask.any()):\n            break\n\n'+needle)
 scope=dict(original.__globals__);exec(compile(patched_source,'<review3-cpu-exit>','exec'),scope)
 candidate=scope['torch_impl']
 def equal_tree(a,b):
  if isinstance(a,torch.Tensor):return torch.equal(a,b)
  if isinstance(a,(list,tuple)):return len(a)==len(b) and all(equal_tree(x,y) for x,y in zip(a,b))
  return a==b
 def compare(a,b):
  ah=batched_hyps_to_hypotheses(a[0],a[1]);bh=batched_hyps_to_hypotheses(b[0],b[1])
  return all(equal_tree(x.y_sequence,y.y_sequence) and equal_tree(x.timestamp,y.timestamp) and x.score==y.score for x,y in zip(ah,bh)) and all(equal_tree(getattr(a[2],k),getattr(b[2],k)) for k in ('predictor_states','predictor_outputs','labels','decoded_lengths','fusion_states_list'))
 with torch.inference_mode():
  differences=0
  for computer,args,kwargs in captured:
   aa=original(computer,*copy.deepcopy(args),**copy.deepcopy(kwargs))
   bb=candidate(computer,*copy.deepcopy(args),**copy.deepcopy(kwargs))
   differences+=not compare(aa,bb)
  timings={'control':[],'cpu_exit':[]}
  for order in (('control','cpu_exit'),('cpu_exit','control'),('control','cpu_exit')):
   for name in order:
    fn=original if name=='control' else candidate
    prepared=[(c,copy.deepcopy(args),copy.deepcopy(kwargs)) for c,args,kwargs in captured]
    start=time.perf_counter()
    for computer,args,kwargs in prepared:fn(computer,*args,**kwargs)
    timings[name].append(time.perf_counter()-start)
 report.update(status='passed',captured_calls=len(captured),calls_with_output_or_state_difference=differences,timing_s=timings)
 engine.close()
finally:
 (root/f'decoder-{os.environ["SLURM_JOB_ID"]}.json').write_text(json.dumps(report,indent=2)+'\n')
 print(json.dumps(report,indent=2))
