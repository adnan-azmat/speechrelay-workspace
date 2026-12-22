"""Remove only this follow-up's resources, after every client has finished."""
import json
import subprocess
import time
from datetime import datetime, timezone
from pathlib import Path

root = Path(__file__).parent
for path in root.glob('results*.json'):
    assert json.loads(path.read_text())['status'] != 'running', f'client still running: {path.name}'


def read(kind):
    return json.loads(subprocess.check_output(['modal', kind, 'list', '--json'], text=True, timeout=30))

apps = [a for a in read('app') if a['Description'].startswith('speechrelay-startup-20261020-')]
for app in apps:
    if app['State'] != 'stopped':
        subprocess.run(['modal','app','stop',app['App ID']],check=True,timeout=60)
deadline = time.monotonic() + 90
while True:
    containers = [c for c in read('container') if c.get('App Name','').startswith('speechrelay-startup-20261020-')]
    if not containers:
        break
    if time.monotonic() > deadline:
        raise TimeoutError('experiment containers remain after stopping apps')
    time.sleep(2)
subprocess.run(['modal','volume','delete','speechrelay-startup-20261020','--yes','--allow-missing'],check=True,timeout=60)
Path('/tmp/speechrelay-modal-startup-auth').unlink(missing_ok=True)
deadline = time.monotonic() + 60
while True:
    apps = [a for a in read('app') if a['Description'].startswith('speechrelay-startup-20261020-')]
    if len(apps) == 3 and all(a['State'] == 'stopped' and str(a['Tasks']) == '0' for a in apps):
        break
    if time.monotonic() > deadline:
        raise TimeoutError('app stop metadata has not converged')
    time.sleep(2)
volumes = read('volume')
assert not any(v.get('Name') == 'speechrelay-startup-20261020' for v in volumes)
(root/'cleanup.json').write_text(json.dumps({'checked_utc':datetime.now(timezone.utc).isoformat(),
    'apps':apps,'experiment_containers':containers,'remaining_volumes':volumes,
    'temporary_auth_file_removed':True},indent=2)+'\n')
print('All three follow-up apps stopped; no experiment containers; temporary volume and auth file removed.')
