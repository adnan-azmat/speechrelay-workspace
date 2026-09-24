#!/bin/bash
# #52/#53 capacity worker: production's start-dicon (deploy/azure/cloud-init.yaml
# at dicon_serve 41200ab) without managed identity or the table key store.
# Secrets arrive as root-only files and are deleted after use; nothing secret
# is echoed. Run as root.
set -euo pipefail
IMAGE=speechrelayacr.azurecr.io/dicon-serve@sha256:9517c8220fcc778dde92ebe102194bf446f913f6a6723f2a04a0adfa9018a0a4
MODEL_URL=https://speechrelayartifacts.blob.core.windows.net/models/dicon-serve/2026-08-19-amd64
WORKERS=2
CORES=8

export DEBIAN_FRONTEND=noninteractive
apt-get update -q >/dev/null
apt-get install -y -q docker.io >/dev/null
archive=$(mktemp)
curl -fsSL https://github.com/Azure/azure-storage-azcopy/releases/download/v10.31.0/azcopy_linux_amd64_10.31.0.tar.gz -o "$archive"
printf '%s  %s\n' '1864e3876370186bf81f425b0cc4b67e60341b12035192a37d8b633e19c41fa3' "$archive" | sha256sum -c - >/dev/null
tar -xzf "$archive" --strip-components=1 -C /usr/local/bin --wildcards '*/azcopy'

docker login speechrelayacr.azurecr.io --username 00000000-0000-0000-0000-000000000000 --password-stdin </root/acr.token >/dev/null
rm -f /root/acr.token
docker pull -q "$IMAGE"

install -d -m 0755 /srv/dicon/models
azcopy copy "$MODEL_URL/*?$(cat /root/models.sas)" /srv/dicon/models --recursive=true --log-level=ERROR >/dev/null
rm -f /root/models.sas
(cd /srv/dicon/models && sha256sum -c SHA256SUMS >/dev/null)
chmod -R a+rX /srv/dicon/models
echo "model artifact verified"

install -d -m 0700 -o 1000 -g 1000 /var/lib/dicon/usage /var/lib/dicon/content
groupadd -f -g 2000 dicon
install -d -m 0750 -o root -g dicon /etc/dicon
(umask 077; printf 'Bearer %s\n' "$(openssl rand -hex 32)" >/etc/dicon/credential)
chown root:dicon /etc/dicon/credential && chmod 0640 /etc/dicon/credential
install -d -m 0770 -o 1000 -g 1000 /run/dicon/slots /run/dicon/auth-throttle

for i in $(seq 0 $((WORKERS - 1))); do
  cpuset=$(lscpu -p=CPU,CORE,SOCKET | awk -F, -v want="$CORES" -v skip="$((i * CORES))" '!/^#/ { k=$2 ":" $3; if (!seen[k]++ && n++ >= skip && taken++ < want) out=out (out?",":"") $1 } END { print out }')
  test "$(awk -F, '{print NF}' <<<"$cpuset")" -eq "$CORES"
  docker rm -f "dicon-serve-$i" >/dev/null 2>&1 || true
  docker run -d --name "dicon-serve-$i" --network host \
    --cpuset-cpus "$cpuset" --memory 6g --read-only \
    --tmpfs /tmp:rw,noexec,nosuid,mode=1777,size=768m \
    --group-add 2000 \
    -v /srv/dicon/models:/models:ro \
    -v /etc/dicon:/etc/dicon:ro \
    -v /var/lib/dicon/usage:/var/lib/dicon/usage \
    -v /var/lib/dicon/content:/var/lib/dicon/content \
    -v /run/dicon/slots:/var/lib/dicon/slots \
    -v /run/dicon/auth-throttle:/var/lib/dicon/auth-throttle \
    -e DICON_HOST=0.0.0.0 \
    -e DICON_AUTH_HEADER_FILE=/etc/dicon/credential \
    -e DICON_THROTTLE_CLIENT_HEADER=cf-connecting-ip \
    -e DICON_THROTTLE_TRUSTED_PEERS=10.60.1.0/24 \
    -e DICON_USAGE_JOURNAL=/var/lib/dicon/usage/usage.jsonl \
    -e DICON_CONTENT_SPOOL=/var/lib/dicon/content \
    -e DICON_HOST_SLOT_DIR=/var/lib/dicon/slots \
    -e DICON_AUTH_THROTTLE_DIR=/var/lib/dicon/auth-throttle \
    -e DICON_WORKERS_PER_VM="$WORKERS" \
    -e DICON_PREQUANT_ARTIFACT=/models/se_dicon_int8 \
    -e DICON_SORTFORMER_NEMO=/models/sortformer.nemo \
    -e DICON_PORT="$((8000 + i))" \
    -e DICON_THREADS="$CORES" \
    -e DICON_MAX_SPEAKERS_PER_SESSION=2 \
    -e DICON_MAX_SORTFORMER_SESSIONS=4 \
    -e DICON_MAX_ASR_BATCH_ROWS=2 \
    -e DICON_MAX_ENROLLED_ASR_ROWS=1 -e DICON_MAX_PENDING_SESSIONS=8 \
    -e DICON_MAX_SESSIONS_WITH_ENROLLMENT=1 \
    -e DICON_DRAIN_TIMEOUT_SECONDS=45 "$IMAGE" >/dev/null
  echo "dicon-serve-$i cpuset=$cpuset"
done
for i in $(seq 0 $((WORKERS - 1))); do
  for _ in $(seq 1 90); do
    if [ "$(curl -s -o /dev/null -w '%{http_code}' "http://127.0.0.1:$((8000 + i))/ready")" = 200 ]; then
      echo "dicon-serve-$i ready"
      continue 2
    fi
    sleep 5
  done
  echo "dicon-serve-$i NOT ready" >&2
  docker logs --tail 30 "dicon-serve-$i" >&2
  exit 1
done
lscpu | grep -E "Model name|^CPU\(s\)|Thread|Core"
docker inspect --format '{{.Name}} {{.Image}} {{.HostConfig.CpusetCpus}} {{.HostConfig.Memory}}' $(docker ps -q)
