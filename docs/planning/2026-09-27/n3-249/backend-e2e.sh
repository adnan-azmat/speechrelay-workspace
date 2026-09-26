set -eu
cd /srv/dicon/n3-review
AZCOPY_AUTO_LOGIN_TYPE=MSI azcopy copy 'https://speechrelayartifacts.blob.core.windows.net/models/review-249/test.wav' test.wav >audio-copy.log 2>&1
docker exec -i dicon-serve-0 sh -c 'cat > /tmp/review.wav' < test.wav
docker exec -i dicon-serve-0 python - <<'PY'
import json,wave,threading,time,base64,concurrent.futures,urllib.request,urllib.error,hashlib,os
from websockets.sync.client import connect
with wave.open('/tmp/review.wav','rb') as f:
 assert (f.getframerate(),f.getnchannels(),f.getsampwidth())==(16000,1,2)
 audio=f.readframes(f.getnframes())
credential=next(x for x in open('/etc/dicon/credential').read().splitlines() if x)
def run(mode,port,pcm):
 events=[];start=time.monotonic()
 with connect(f'ws://127.0.0.1:{port}/v1/stream',subprotocols=['dicon.v1'],additional_headers={'Authorization':credential},open_timeout=20,close_timeout=10) as ws:
  ws.send(json.dumps({'type':'session.create','mode':mode,'expected_num_speakers':2 if mode=='mt_asr' else 1}))
  accepted=json.loads(ws.recv(timeout=30));assert accepted['type']=='session.accepted',accepted['type']
  if mode=='ts_asr':
   enrollment=audio[:6*32000]*2
   ws.send(json.dumps({'type':'enrollment.submit','audio_b64':base64.b64encode(enrollment).decode()}))
  ws.send(json.dumps({'type':'stream.start'}))
  send_errors=[]
  def send():
   try:
    for offset in range(0,len(pcm),10240):
     chunk=pcm[offset:offset+10240];ws.send(chunk);time.sleep(len(chunk)/32000)
    ws.send(json.dumps({'type':'stream.end'}))
   except Exception as e:send_errors.append(type(e).__name__)
  sender=threading.Thread(target=send);sender.start()
  while True:
   event=json.loads(ws.recv(timeout=60));events.append(event)
   if event['type'] in ('error','session.completed'):break
  sender.join(timeout=5)
  completed=next((e for e in events if e['type']=='session.completed'),None)
  finals=[e for e in events if e['type']=='transcript.final']
  errs=[{'code':e.get('code'),'message':e.get('message')} for e in events if e['type']=='error']
  result={'mode':mode,'port':port,'completed':completed,'finals':len(finals),'speakers':list({e.get('speaker') for e in finals}),'errors':errs,'sender_errors':send_errors,'input_seconds':len(pcm)/32000,'elapsed_seconds':round(time.monotonic()-start,3),'ts_enrollment_seconds':12 if mode=='ts_asr' else None}
  result['passed']=bool(completed and finals and not errs and not send_errors and abs(completed['audio_seconds']-len(pcm)/32000)<1e-7)
  return result
with concurrent.futures.ThreadPoolExecutor(2) as pool:
 jobs=[pool.submit(run,'mt_asr',8000,audio+bytes(346)),pool.submit(run,'ts_asr',8001,audio[:30*32000]+bytes(158))]
 results=[j.result() for j in jobs]
try:urllib.request.urlopen('http://127.0.0.1:8000/v1/metadata');unauth=200
except urllib.error.HTTPError as e:unauth=e.code
receipt={'results':results,'unauthorized_metadata_status':unauth,'scope':'WebSocket lifecycle and transcript smoke; TS enrollment repeats six clean seconds, not an accuracy or capacity benchmark.'}
print('BACKEND_E2E '+json.dumps(receipt));assert all(r['passed'] for r in results) and unauth==401
PY
