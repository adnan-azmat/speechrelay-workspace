"""Slurm-only paired service-engine scoring (copied from session 17's heat4-integration lane; adds --prequant)."""
import argparse, ast, dataclasses, hashlib, json, os, resource, subprocess, sys, time
from pathlib import Path
assert os.environ.get('SLURM_JOB_ID')
p=argparse.ArgumentParser();p.add_argument("--start",type=int,default=0);p.add_argument("--int8",action="store_true");p.add_argument("--prequant");p.add_argument('--arm',choices=['A','B','C','D','heat4'],required=True);p.add_argument('--limit',type=int,default=8);a=p.parse_args()
root=Path('/home3/adnan/exp/heat4-int8-artifact-20260927');output=root/f'quality-{a.arm}-{os.environ["SLURM_JOB_ID"]}.json'
report={'status':'failed','arm':a.arm,'asr_int8':a.int8,'prequant':a.prequant,'job_id':os.environ['SLURM_JOB_ID'],'git_revision':subprocess.check_output(['git','rev-parse','HEAD'],text=True).strip(),'git_diff_sha256':hashlib.sha256(subprocess.check_output(['git','diff','HEAD'])).hexdigest(),'source_sha256':{str(f):hashlib.sha256(f.read_bytes()).hexdigest() for f in Path('dicon_serve').rglob('*.py')},'rows':[]}
try:
 import numpy as np, soundfile as sf
 from lhotse import CutSet
 from scipy.optimize import linear_sum_assignment
 sys.path.append('/home3/adnan/repos/DiCoNe')
 from dicon.eval.scoring import score_session, aggregate
 from dicon.txt_norm import get_text_norm
 from dicon_serve.pipeline import PipelineConfig
 from dicon_serve.service.real_engine import RealEngineConfig, RealStreamingEngine
 from dicon_serve.service.heat_engine import HeatStreamingEngine
 from dicon_serve.service.engine import AudioWork
 from dicon_serve.service.session import Session
 from dicon_serve.service.protocol import Mode
 cores={}
 for cpu in sorted(os.sched_getaffinity(0)):
  d=Path(f'/sys/devices/system/cpu/cpu{cpu}/topology');cores.setdefault(((d/'physical_package_id').read_text(),(d/'core_id').read_text()),cpu)
 chosen=list(cores.values())[:8];assert len(chosen)==8;os.sched_setaffinity(0,chosen);report['affinity']=chosen
 norm=get_text_norm('whisper_nsf')
 def segment(uid,speaker,word,start,end):return dict(session_id=uid,speaker=str(speaker),words=norm(word),start_time=float(start),end_time=float(end))
 rows=[]
 if a.arm=='heat4':
  index=json.loads(Path('/home3/adnan/exp/DiCoN_refine20260925/test/index.json').read_text())[a.start:a.limit]
  for item in index:
   rows.append(dict(id=item['id'],meeting=item['meeting'],wav=item['wav'],offset=0,duration=item['duration'],ref=[segment(item['id'],w['speaker'],w['word'],w['start'],w['end']) for w in item['words']]))
 else:
  side=json.loads(Path('/home3/adnan/data/TS_ASR/long_session_245/clip/mix_2spk_120s.json').read_text());ref=[]
  for turn in side['turns']:
   parts=Path(turn['source']);align=Path('/home3/adnan/data/LibriSpeech/test-clean')/parts.parent/(parts.parent.name and (parts.parts[0]+'-'+parts.parts[1]+'.alignments.txt'))
   line=next(l for l in align.read_text().splitlines() if l.startswith(parts.stem+'$'));_,words,ends=line.split('$');words=ast.literal_eval(words);ends=ast.literal_eval(ends);start=0
   for word,end in zip(words,ends):
    if word!='?' and turn['start_s']+end<=min(turn['end_s'],120):ref.append(segment('demo',turn['speaker_id'],word,turn['start_s']+start,turn['start_s']+end))
    start=end
  rows.append(dict(id='demo',meeting='demo',wav='/home3/adnan/data/TS_ASR/long_session_245/clip/mix_2spk_120s.wav',offset=0,duration=120,ref=ref))
  for dataset in ['ami_sdm_test','nsf_eval_small_gt']:
   count=0
   for cut in CutSet.from_file('/home3/adnan/data/TS_ASR/cpu_eval_20260802/master_manifests/'+dataset+'.jsonl.gz'):
    if len({s.speaker for s in cut.supervisions})>4:continue
    # Fixed first 120 seconds of the first two qualifying recordings. Only
    # complete aligned words are scored; crossing boundary words are excluded.
    ref=[]
    for sup in cut.supervisions:
     for w in (sup.alignment or {}).get('word',[]):
      if w.start>=0 and w.start+w.duration<=120:ref.append(segment(cut.id,sup.speaker,w.symbol,w.start,w.start+w.duration))
    if not ref:continue
    rows.append(dict(id=cut.id,meeting=cut.recording_id,cut=cut,offset=0,duration=min(120,cut.duration),ref=ref));count+=1
    if count==2:break
  rows=rows[:a.limit]
 report['data']=[{k:v for k,v in row.items() if k!='cut'} for row in rows]
 sf_old='/home3/adnan/.cache/huggingface/hub/models--nvidia--diar_streaming_sortformer_4spk-v2.1/blobs/8abd32832159c6ac1148c926b7276f35ba34582c444e559dce1f1253fea42ef8'
 options=dict(threads=8,blank_bias=.5,att_context=[70,13 if a.arm in ['A','C'] else 9],diar_mask_mode='hard',min_active_s=1.,quantize_diar=False,diar_threshold=.5)
 if a.arm in ['A','B']:options.update(sortformer_nemo=sf_old,diar_chunk_len=12,diar_right_context=4,diar_left_context=1,diar_fifo_len=188,diar_spkcache_len=188,diar_spkcache_update_period=144)
 else:options.update(diar_chunk_len=8,diar_right_context=2,diar_left_context=0,diar_fifo_len=264,diar_spkcache_len=264,diar_spkcache_update_period=222)
 if a.arm=='heat4' and a.prequant:options.update(prequant_artifact=a.prequant,require_artifact_hashes=True)
 elif a.arm=='heat4':options['nemo_path']='/home3/adnan/exp/DiCoN_refine20260925/artifacts/heat4/heat4.nemo'
 else:options.update(prequant_artifact='/home3/adnan/data/TS_ASR/session_tail/artifact/run-13969/prequant_cpu',require_artifact_hashes=True)
 options["quantize_asr"]=a.int8
 cfg=PipelineConfig(**options);base=HeatStreamingEngine if a.arm=='heat4' else RealStreamingEngine
 class Probe(base):
  def _on_probabilities(self,state,begin,probs,events):
   self.trace.extend(probs.tolist());return super()._on_probabilities(state,begin,probs,events)
  def _add_row(self,state,slot,start_frame,enrollment):
   super()._add_row(state,slot,start_frame,enrollment=enrollment);self.origins[slot]=start_frame*.08
  def _publish_emission(self,state,transcript,emission,events):
   if a.arm!='heat4':
    self.new_words.extend((emission.row.slot,dataclasses.replace(w,start=w.start+self.origins[emission.row.slot],end=w.end+self.origins[emission.row.slot])) for w in emission.words)
   return super()._publish_emission(state,transcript,emission,events)
 eng=Probe(RealEngineConfig(cfg));report['config']=dataclasses.asdict(cfg);report['metadata']=eng.metadata();report['load_asr_s']=eng.pipeline.load_asr_s;report['rss_after_load_gb']=eng.pipeline.rss_after_load_gb
 for row in rows:
  if 'cut' in row:audio=row['cut'].truncate(offset=0,duration=row['duration']).load_audio()[0]
  else:audio,rate=sf.read(row['wav'],dtype='float32');assert rate==16000
  audio=np.asarray(audio[:int(row['duration']*16000)],dtype=np.float32);eng.trace=[];eng.origins={};eng.new_words=[];hyp=[];published={};virtual=0;timeline=[];events=[];start_wall=time.perf_counter();cpu=time.process_time()
  eng.open(Session(row['id'],row['id'],Mode.MT,8 if a.arm=='heat4' else 4))
  for start in range(0,len(audio),5120):
   end=min(start+5120,len(audio));t=time.perf_counter();result=eng.process([AudioWork(row['id'],audio[start:end],final=end==len(audio))])[row['id']];step=time.perf_counter()-t;virtual=max(virtual,end/16000)+step
   timeline.append({'audio_s':end/16000,'step_s':step,'queue_lag_s':virtual-end/16000})
   if a.arm!='heat4':
    for slot,w in eng.new_words:hyp.append({**segment(row['id'],f'speaker_{slot}',w.word,w.start,w.end),'committed_at':virtual})
    eng.new_words=[]
   for event in result:
    if event.kind=='partial':published.setdefault(event.payload['speaker'],[]).extend([virtual]*len(event.payload['appended']))
    if a.arm=='heat4' and event.kind=='final':
     for i,w in enumerate(event.payload['_words']):
      pub=published.get(event.payload['speaker'],[]);hyp.append({**segment(row['id'],event.payload['speaker'],w.word,w.start,w.end),'committed_at':pub[i] if i<len(pub) else virtual})
    events.append({'kind':event.kind,'payload':{k:v for k,v in event.payload.items() if k!='_words'}})
  wall=time.perf_counter()-start_wall;cpu=time.process_time()-cpu;assert sum(e['kind']=='completed' for e in events)==1
  ref=[s for s in row['ref'] if s['words']];clean=[{k:v for k,v in s.items() if k!='committed_at'} for s in hyp if s['words']];score=score_session(ref,clean)
  probs=np.array(eng.trace);activity=probs>=.5;speakers=sorted({s['speaker'] for s in ref});oracle=np.zeros((len(probs),len(speakers)))
  for s in ref:oracle[max(0,int(s['start_time']/.08)):min(len(probs),int(np.ceil(s['end_time']/.08))),speakers.index(s['speaker'])]=1
  overlap=oracle.T@activity;rr,cc=linear_sum_assignment(-overlap);best=overlap[rr,cc].sum();rc=oracle.sum(1);hc=activity.sum(1);miss=np.maximum(rc-hc,0).sum();fa=np.maximum(hc-rc,0).sum();conf=np.minimum(rc,hc).sum()-best
  measured=dict(id=row['id'],meeting=row['meeting'],metrics=score,wall_s=wall,cpu_s=cpu,rtf=wall/(len(audio)/16000),audio_seconds=len(audio)/16000,max_rss_kib=resource.getrusage(resource.RUSAGE_SELF).ru_maxrss,der=dict(miss=float(miss),false_alarm=float(fa),confusion=float(conf),reference=float(rc.sum()),der=float((miss+fa+conf)/max(rc.sum(),1))),hypotheses=hyp,timeline=timeline,events=events)
  # Exact-word greedy matches within the DER-optimal speaker mapping are a
  # diagnostic delay, not an ASR-alignment latency estimate for wrong words.
  delays=[]
  for ri,ci in zip(rr,cc):
   reference=sorted((s for s in ref if s['speaker']==speakers[ri]),key=lambda s:s['start_time']);pred=sorted((s for s in hyp if s['speaker']==f'speaker_{ci}'),key=lambda s:s['start_time']);pos=0
   for h in pred:
    match=next((j for j in range(pos,len(reference)) if reference[j]['words']==h['words'] and abs(reference[j]['end_time']-h['end_time'])<=5),None)
    if match is not None:delays.append(h['committed_at']-reference[match]['end_time']);pos=match+1
  measured['matched_word_delay_s']=delays;report['rows'].append(measured);output.write_text(json.dumps(report,indent=2)+'\n')
 eng.close();report['summary']=aggregate([r['metrics'] for r in report['rows']]);report['der_policy']='80 ms word-alignment activity, zero collar, overlap included, optimal global speaker permutation. Not human-VAD DER.';report['status']='passed'
except Exception as exc:report.update(error_type=type(exc).__name__,error=str(exc));raise
finally:output.write_text(json.dumps(report,indent=2)+'\n')
