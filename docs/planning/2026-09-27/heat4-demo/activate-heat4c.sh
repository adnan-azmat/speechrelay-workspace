set -u
cat > /srv/dicon/heat4-demo/docker_api.py <<'PY'
import socket,http.client,json,sys
class Docker(http.client.HTTPConnection):
 def __init__(self):super().__init__('localhost')
 def connect(self):
  self.sock=socket.socket(socket.AF_UNIX,socket.SOCK_STREAM);self.sock.connect('/var/run/docker.sock')
def call(method,path,payload=None):
 c=Docker();c.request(method,path,None if payload is None else json.dumps(payload),{'Content-Type':'application/json'});r=c.getresponse();b=r.read();c.close()
 if r.status>=300:raise RuntimeError(f'Docker API {r.status} {b[:200]!r}')
 return json.loads(b) if b else None
originals=json.load(open('/srv/dicon/n3-demo/original-containers.json'))
def start(name,cfg):
 r=call('POST','/containers/create?name='+name,cfg);call('POST','/containers/'+r['Id']+'/start');print('STARTED',name,cfg['Image'])
SESSIONS=sys.argv[2] if len(sys.argv)>2 else '1'
ROWS=str(4*int(SESSIONS))
if sys.argv[1]=='heat4':
 old=[c for c in originals if c['Name']=='/dicon-serve-0'][0]
 cfg=old['Config'];cfg['Image']='dicon-heat4-demo:24fe04c'
 override={'DICON_ASR_ENGINE':'heat4','DICON_HEAT4_ARTIFACT':'/models/heat4/heat4.nemo','DICON_HEAT4_PRECISION':'int8',
  'DICON_THREADS':'16','DICON_MAX_SPEAKERS_PER_SESSION':'8','DICON_MAX_SESSIONS':SESSIONS,'DICON_MAX_ASR_ROWS':ROWS,'DICON_WORKERS_PER_VM':'1'}
 cfg['Env']=[e for e in cfg['Env'] if e.split('=')[0] not in override and not e.startswith('DICON_PREQUANT_ARTIFACT=')]+[f'{k}={v}' for k,v in override.items()]
 h=old['HostConfig'];h['CpusetCpus']='0-15';h['Memory']=24*1024**3;h['MemorySwap']=24*1024**3;h['AutoRemove']=False;h['RestartPolicy']={'Name':'no'}
 h['Tmpfs']={'/tmp':'rw,noexec,nosuid,mode=1777,size=4g'}
 cfg['HostConfig']=h;cfg['Labels']={**(cfg.get('Labels') or {}),'speechrelay.review':'heat4-demo'};start('dicon-serve-0',cfg)
else:
 for old in originals:
  cfg=old['Config'];cfg['Image']='dicon-n3-demo:9ebdea7';cfg['HostConfig']=old['HostConfig'];start(old['Name'].lstrip('/'),cfg)
PY
cd /srv/dicon/heat4-demo
docker rm -f dicon-serve-0 dicon-serve-1 >/dev/null 2>&1
python3 docker_api.py heat4 ${HEAT4_SESSIONS:-1}
ok=0
for i in $(seq 1 30); do
  [ "$(curl -s -o /dev/null -w '%{http_code}' http://127.0.0.1:8000/ready)" = 200 ] && { ok=1; break; }
  [ "$(docker inspect -f '{{.State.Running}}' dicon-serve-0 2>/dev/null)" = true ] || break
  sleep 10
done
if [ $ok = 1 ]; then echo "HEAT4_READY after ~$((i*10))s"; docker stats --no-stream --format 'mem={{.MemUsage}}' dicon-serve-0;
else
  echo "HEAT4_FAILED: $(docker inspect -f 'exit={{.State.ExitCode}} oom={{.State.OOMKilled}}' dicon-serve-0 2>/dev/null)"
  docker logs --tail 5 dicon-serve-0 2>&1 | grep -i -E "exception|error" | cut -c1-300
  docker rm -f dicon-serve-0 >/dev/null 2>&1; python3 docker_api.py n3; echo ROLLED_BACK_TO_N3
fi
