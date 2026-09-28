#!/bin/bash
# Test only (#259): restart the two-session test worker with DICON_THREADS=$1.
set -euo pipefail
cd /srv/research
sed -i '/^DICON_THREADS=/d' env.list && echo "DICON_THREADS=$1" >> env.list
image=$(docker inspect --format '{{.Config.Image}}' dicon-serve-test)
docker rm -f dicon-serve-test >/dev/null
SPK=/usr/local/lib/python3.10/site-packages/dicon_serve/service
docker run -d --name dicon-serve-test --network host --cpuset-cpus 0-15 --memory 24g --read-only \
  --tmpfs /tmp:rw,noexec,nosuid,mode=1777,size=768m --group-add 2000 \
  -v /srv/dicon/models:/models:ro -v /etc/dicon:/etc/dicon:ro \
  -v /var/lib/dicon/usage:/var/lib/dicon/usage -v /var/lib/dicon/content:/var/lib/dicon/content \
  -v /run/dicon/slots:/var/lib/dicon/slots -v /run/dicon/auth-throttle:/var/lib/dicon/auth-throttle \
  --tmpfs $SPK/__pycache__:rw,mode=1777,size=16m -v /srv/research/server.py:$SPK/server.py:ro \
  --env-file /srv/research/env.list "$image" > /dev/null
for i in $(seq 1 60); do
  s=$(docker inspect --format '{{.State.Status}} {{.State.Health.Status}}' dicon-serve-test 2>/dev/null)
  case "$s" in 'running healthy'|exited*) break;; esac; sleep 5
done
echo "state $s threads $(grep ^DICON_THREADS env.list)"
