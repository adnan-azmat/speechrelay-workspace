"""Read GitHub commit, CI and production deployment receipts without credentials."""
import json, subprocess
from pathlib import Path
root=Path(__file__).resolve().parents[4]
out=Path(__file__).resolve().parent
rows=[]
def run(*args):return subprocess.check_output(args,text=True).strip()
for repo in ['speechrelay-www','speechrelay-docs','speechrelay-play','speechrelay-control','speechrelay-status']:
 sha=run('git','-C',str(root/repo),'rev-parse','HEAD')
 remote=run('git','-C',str(root/repo),'ls-remote','origin','refs/heads/main').split()[0]
 ci=json.loads(run('gh','run','list','-R','adnan-azmat/'+repo,'--branch','main','--limit','3','--json','headSha,status,conclusion,url'))
 row={'repo':repo,'sha':sha,'remote':remote,'ci':[r for r in ci if r['headSha']==sha]}
 if repo!='speechrelay-status':
  deps=json.loads(run('gh','api',f'repos/adnan-azmat/{repo}/deployments?environment=Production&per_page=10'))
  matching=[d for d in deps if d['sha']==sha]
  row['production']=[]
  for d in matching[:1]:
   statuses=json.loads(run('gh','api',f'repos/adnan-azmat/{repo}/deployments/{d["id"]}/statuses'))
   row['production'].append({'sha':d['sha'],'created_at':d['created_at'],'statuses':[{'state':s['state'],'created_at':s['created_at']} for s in statuses]})
 rows.append(row)
(out/'publication-probe.json').write_text(json.dumps(rows,indent=2)+'\n')
for r in rows:print(r['repo'],r['sha'][:7], 'remote matches' if r['sha']==r['remote'] else 'REMOTE DIFFERS',r['ci'],r.get('production','undeployed scaffold'))
