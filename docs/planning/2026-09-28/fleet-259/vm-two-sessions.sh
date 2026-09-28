#!/bin/bash
# Test only, on this one worker instance (#259; the entrypoint imports site-packages, whose .pyc must be masked): serve two HEAT4 sessions so
# the service path can be measured. The image and template are unchanged and
# scale-in deletes the instance, so nothing outlives the window.
set -euo pipefail
mkdir -p /srv/research && chmod 1777 /srv/research && cd /srv/research
umask 077
image=$(docker inspect --format '{{.Config.Image}}' dicon-serve-0)
docker inspect --format '{{range .Config.Env}}{{println .}}{{end}}' dicon-serve-0 | grep '^DICON_' > env.list
echo DICON_MAX_SESSIONS=2 >> env.list
docker cp dicon-serve-0:/usr/local/lib/python3.10/site-packages/dicon_serve/service/server.py server.py
python3 - <<'PY'
from pathlib import Path
p = Path("/srv/research/server.py"); s = p.read_text()
a = 'if max_sessions != 1 or os.environ.get(WORKERS_PER_VM_ENV, "").strip() not in {"", "1"}:'
b = '{"host_slot_dir": slot_dir, "host_max_sessions": 1}'
assert s.count(a) == 1 and s.count(b) == 1
s = s.replace(a, 'if max_sessions not in (1, 2) or os.environ.get(WORKERS_PER_VM_ENV, "").strip() not in {"", "1"}:')
s = s.replace(b, '{"host_slot_dir": slot_dir, "host_max_sessions": max_sessions}')
p.write_text(s)
PY
chmod 644 server.py
systemctl stop dicon-serve@0.service
docker run -d --name dicon-serve-test --network host --cpuset-cpus 0-15 --memory 24g --read-only \
  --tmpfs /tmp:rw,noexec,nosuid,mode=1777,size=768m --group-add 2000 \
  -v /srv/dicon/models:/models:ro -v /etc/dicon:/etc/dicon:ro \
  -v /var/lib/dicon/usage:/var/lib/dicon/usage -v /var/lib/dicon/content:/var/lib/dicon/content \
  -v /run/dicon/slots:/var/lib/dicon/slots -v /run/dicon/auth-throttle:/var/lib/dicon/auth-throttle \
  --tmpfs /usr/local/lib/python3.10/site-packages/dicon_serve/service/__pycache__:rw,mode=1777,size=16m \
  -v /srv/research/server.py:/usr/local/lib/python3.10/site-packages/dicon_serve/service/server.py:ro \
  --env-file /srv/research/env.list "$image" > /dev/null
for i in $(seq 1 60); do
  s=$(docker inspect --format '{{.State.Health.Status}}' dicon-serve-test 2>/dev/null || echo none)
  [ "$s" = healthy ] && break; sleep 5
done
docker ps --format '{{.Names}} {{.Status}}'
grep -c 'host_max_sessions": max_sessions' server.py
docker logs dicon-serve-test 2>&1 | grep -iE 'error|traceback' | head -3 || true
