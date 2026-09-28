"""#259 A/B through the real Scheduler (derived from Astra's REVIEW-3 probe).

Two HEAT4 sessions, no sockets or stores. `--arm old` restores the behaviour
before core 28da53e: the collector always waits `batch_wait_ms` (no streaming
set, so no early exit) and NeMo's original label loop (no CPU exit). `--arm
new` is the committed code. Each client awaits push_pcm exactly as the
WebSocket receive loop does.
"""
import os
assert os.environ.get('SLURM_JOB_ID'), 'Slurm only'
import argparse, asyncio, hashlib, json, time
from pathlib import Path
p=argparse.ArgumentParser()
p.add_argument('--mode',choices=['direct','scheduler'],required=True)
p.add_argument('--phase',type=float,default=0)
p.add_argument('--wait-ms',type=float,default=8)
p.add_argument('--threads',type=int,default=16)
p.add_argument('--seconds',type=float,default=120)
p.add_argument('--arm',choices=['old','new'],required=True)
a=p.parse_args()
physical={}
for cpu in sorted(os.sched_getaffinity(0)):
 d=Path(f'/sys/devices/system/cpu/cpu{cpu}/topology')
 physical.setdefault(((d/'physical_package_id').read_text(),(d/'core_id').read_text()),cpu)
cpus=list(physical.values())[:16]
assert len(cpus)==16
os.sched_setaffinity(0,cpus)
import numpy as np
import soundfile as sf
import torch
from dicon_serve.pipeline import PipelineConfig
from dicon_serve.service.config import ServiceConfig
from dicon_serve.service.engine import AudioWork
from dicon_serve.service.heat_engine import HeatPipeline, HeatStreamingEngine
from dicon_serve.service.real_engine import RealEngineConfig
from dicon_serve.service.protocol import Mode, HeatSessionCreate
from dicon_serve.service.session import Session
from dicon_serve.service.scheduler import Scheduler
from dicon_serve.service.metrics import Metrics
ROOT=Path('/home3/adnan/exp/scheduler-259-20260928')
ART='/home3/adnan/exp/heat4-int8-artifact-20260927/heat4_int8'
wave,rate=sf.read('/home3/adnan/exp/heat4-integration-20260927/eight-120s.wav',dtype='float32')
assert rate==16000
pcm=np.clip(wave*32768,-32768,32767).astype('<i2')
wave=pcm.astype(np.float32)/32768
length=int(a.seconds*16000)
assert length<=len(wave)
wave=wave[:length]; pcm=pcm[:length]
report={'status':'failed','job':os.environ['SLURM_JOB_ID'],'args':vars(a),'affinity':cpus,'core_revision':__import__('subprocess').check_output(['git','rev-parse','HEAD'],text=True).strip(),'torch':torch.__version__,'cpu_model':next(x.split(':',1)[1].strip() for x in Path('/proc/cpuinfo').read_text().splitlines() if x.startswith('model name')),'trace':[],'sessions':[]}
class Probe(HeatStreamingEngine):
 def warmup(self):
  super().warmup()
  self.open(Session('warm','warm',Mode.MT,8))
  for start in range(0,20*16000,5120):
   end=min(start+5120,20*16000)
   super().process([AudioWork('warm',wave[start:end],final=end==20*16000)])
  self.record=True
 def counts(self):
  return [self.diarizer.wall_s,self.asr.encoder_wall_s,self.asr.decoder_wall_s,self.diarizer.forward_steps,self.diarizer.batch_sessions_total,self.asr.forward_steps,self.asr.batch_rows_total]
 def process(self,work):
  before=self.counts(); t=time.perf_counter()
  result=super().process(work)
  if getattr(self,'record',False):
   report['trace'].append({'start':t,'wall':time.perf_counter()-t,'work':[(x.session_id,len(x.audio),x.final) for x in work], 'delta':[y-x for x,y in zip(before,self.counts())]})
  return result
holder={}
def factory():
 cfg=PipelineConfig(prequant_artifact=ART,require_artifact_hashes=True,threads=a.threads,blank_bias=.5,att_context=[70,9],diar_mask_mode='hard',min_active_s=1.,diar_threshold=.5,diar_chunk_len=8,diar_right_context=2,diar_left_context=0,diar_fifo_len=192,diar_spkcache_len=264,diar_spkcache_update_period=200)
 engine=Probe(RealEngineConfig(cfg,max_sortformer_sessions=4,max_asr_rows=8),pipeline=HeatPipeline(cfg))
 if a.arm=='old':
  from nemo.collections.asr.parts.submodules.transducer_decoding.rnnt_label_looping import GreedyBatchedRNNTLabelLoopingComputer as C
  C.torch_impl=getattr(C.torch_impl,'_speechrelay_original',C.torch_impl)
 report['label_loop_cpu_exit']=bool(getattr(__import__('nemo.collections.asr.parts.submodules.transducer_decoding.rnnt_label_looping',fromlist=['x']).GreedyBatchedRNNTLabelLoopingComputer.torch_impl,'_speechrelay_cpu_exit',False))
 holder['engine']=engine
 return engine
class RecordMetrics(Metrics):
 def __init__(self): super().__init__(); self.queues=[]
 def observe_latency(self,name,value):
  if name=='command_queue_delay_seconds': self.queues.append(value)
  return super().observe_latency(name,value)
def dist(values):
 return {str(q):float(np.percentile(values,q)) for q in (50,95,99)} if values else {}
def summarize():
 trace=report['trace']; duration=a.seconds
 totals=np.array([r['delta'] for r in trace]).sum(0)
 report['summary']={'process_s_per_stream_duration':sum(x['wall'] for x in trace)/duration,'n3_s':float(totals[0]),'encoder_s':float(totals[1]),'decoder_s':float(totals[2]),'n3_forwards':int(totals[3]),'n3_mean_batch':float(totals[4]/max(totals[3],1)),'asr_forwards':int(totals[5]),'asr_mean_batch':float(totals[6]/max(totals[5],1)),'process_calls':len(trace),'mean_work_sessions':sum(len(x['work']) for x in trace)/len(trace)}
async def scheduled():
 metrics=RecordMetrics()
 cfg=ServiceConfig(asr_engine='heat4',heat4_artifact=ART,heat4_precision='int8',max_sessions=2,max_asr_rows=8,max_speakers_per_session=8,batch_wait_ms=a.wait_ms,idle_timeout_seconds=90,max_pending_events=4096)
 sch=Scheduler(factory,cfg,metrics)
 if a.arm=='old':
  sch._collect_commands=lambda streaming=frozenset(),_f=Scheduler._collect_commands.__get__(sch):_f(frozenset())
 try:
  await sch.start()
  ids=[]
  for _ in range(2):
   accepted=await sch.create(HeatSessionCreate(mode=Mode.MT,expected_num_speakers=8))
   ids.append(accepted.session_id)
   await sch.start_stream(accepted.session_id)
  start=time.perf_counter()+.1
  cpu=time.process_time()
  async def client(index,sid):
   origin=start+index*a.phase
   stats={'index':index,'samples':[],'errors':0,'words':[],'completed':False,'push_wait_s':[]}
   async def consume():
    while True:
     event=await sch.next_event(sid,timeout=180)
     typ=event['type']
     if typ=='transcript.partial':stats['samples'].append([event['audio_end_s'],time.perf_counter()-origin-event['audio_end_s']])
     if typ=='transcript.final':stats['words'].append([event['speaker'],event['text']])
     if typ=='error':stats['errors']+=1
     if typ=='session.completed':stats['completed']=True;return
   receive=asyncio.create_task(consume())
   # Mirrors app._receive_messages: one outstanding push per client.
   for offset in range(0,len(pcm),5120):
    end=min(offset+5120,len(pcm));deadline=origin+end/16000
    await asyncio.sleep(max(0,deadline-time.perf_counter()))
    t=time.perf_counter(); await sch.push_pcm(sid,pcm[offset:end].tobytes()); stats['push_wait_s'].append(time.perf_counter()-t)
   await sch.finish(sid)
   await receive
   samples=np.array(stats['samples']); valid=(samples[:,0]>30)&(samples[:,0]<a.seconds)
   stats['slope']=float(np.polyfit(samples[valid,0],samples[valid,1],1)[0]); stats['lag_percentiles']=dist(samples[valid,1].tolist())
   report['sessions'].append(stats)
  await asyncio.gather(*(client(i,sid) for i,sid in enumerate(ids)))
  report['cpu_s']=time.process_time()-cpu
  report['command_queue_percentiles']=dist(metrics.queues)
  report['metrics']=metrics.render()
 finally: await sch.shutdown()
def direct():
 engine=factory(); engine.warmup(); ids=['s0','s1']
 for sid in ids: engine.open(Session(sid,sid,Mode.MT,8))
 virtual=0.;samples=[];words={sid:[] for sid in ids};cpu=time.process_time()
 for offset in range(0,len(wave),5120):
  end=min(offset+5120,len(wave));t=time.perf_counter()
  result=engine.process([AudioWork(sid,wave[offset:end],final=end==len(wave)) for sid in ids])
  elapsed=time.perf_counter()-t;virtual=max(virtual,end/16000)+elapsed;samples.append([end/16000,virtual-end/16000])
  for sid,evs in result.items():
   for e in evs:
    if e.kind=='final':words[sid].append([e.payload['speaker'],e.payload['text']])
 report['cpu_s']=time.process_time()-cpu
 report['direct_samples']=samples;report['direct_words']=words
 engine.close()
try:
 if a.mode=='direct':direct()
 else:asyncio.run(scheduled())
 summarize();report['status']='passed'
finally:
 name=f"scheduler-{a.arm}-{a.mode}-p{a.phase}-w{a.wait_ms}-t{a.threads}-s{int(a.seconds)}-r{os.environ.get('REPEAT','0')}-{os.environ['SLURM_JOB_ID']}.json"
 (ROOT/name).write_text(json.dumps(report,indent=2)+'\n')
 print(name, report.get('summary'),flush=True)
