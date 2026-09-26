set -eu
cd /srv/dicon/n3-demo
python3 - <<'PY'
import subprocess,json,os,hashlib
configs=json.loads(subprocess.check_output(['docker','inspect','dicon-serve-0','dicon-serve-1']))
fd=os.open('original-containers.json',os.O_WRONLY|os.O_CREAT|os.O_TRUNC,0o600)
with os.fdopen(fd,'w') as f: json.dump(configs,f)
paths=[]
for root,dirs,files in os.walk('/srv/dicon/models/se_dicon_int8'):
 for name in sorted(files):
  p=os.path.join(root,name); h=hashlib.sha256()
  with open(p,'rb') as f:
   for b in iter(lambda:f.read(8*1024*1024),b''):h.update(b)
  paths.append({'file':os.path.relpath(p,'/srv/dicon/models/se_dicon_int8'),'sha256':h.hexdigest()})
with open('asr-before.json','w') as f:json.dump(paths,f)
print('ASR_FILES_HASHED',len(paths))
PY
systemctl stop dicon-serve@0.service dicon-serve@1.service
cp -p /srv/dicon/models/sortformer.nemo sortformer-original.nemo
cp n3.nemo /srv/dicon/models/sortformer.nemo
chmod 644 /srv/dicon/models/sortformer.nemo
python3 - <<'PY'
import socket,http.client,json,time
class Docker(http.client.HTTPConnection):
 def __init__(self):super().__init__('localhost')
 def connect(self):
  self.sock=socket.socket(socket.AF_UNIX,socket.SOCK_STREAM);self.sock.connect('/var/run/docker.sock')
def call(method,path,payload=None):
 c=Docker();c.request(method,path,None if payload is None else json.dumps(payload),{'Content-Type':'application/json'});r=c.getresponse();b=r.read();c.close()
 if r.status>=300:raise RuntimeError(f'Docker API {r.status} {b[:200]!r}')
 return json.loads(b) if b else None
for old in json.load(open('original-containers.json')):
 name=old['Name'].lstrip('/');cfg=old['Config'];cfg['Image']='dicon-n3-demo:9ebdea7';cfg['HostConfig']=old['HostConfig']
 cfg['Labels']={**(cfg.get('Labels') or {}),'speechrelay.review':'demo','speechrelay.source':'9ebdea7'}
 result=call('POST','/containers/create?name='+name,cfg);call('POST','/containers/'+result['Id']+'/start');print('STARTED',name)
PY
