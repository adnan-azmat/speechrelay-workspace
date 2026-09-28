#!/bin/bash
# Runs on the fleet worker through `az vmss run-command` (#258). Fetches the
# research harness and clip with the VM's managed identity, then runs the
# lockstep test for 1, 2 and 3 sessions in one-off containers of the serving
# image, same cores and model mount as dicon-serve-0. Detached; poll out-*.json.
set -euo pipefail
mkdir -p /srv/research && chmod 1777 /srv/research && cd /srv/research
AZCOPY_AUTO_LOGIN_TYPE=MSI azcopy copy \
  'https://speechrelayartifacts.blob.core.windows.net/models/dicon-serve/research/2026-09-28-258/*' \
  /srv/research --recursive=true >/srv/research/azcopy.log 2>&1
sha256sum /srv/research/eight-600s.wav /srv/research/vmconc.py > /srv/research/sha256.txt
image=$(docker inspect --format '{{.Config.Image}}' dicon-serve-0)
cat > /srv/research/run.sh <<RUN
#!/bin/bash
for n in 1 2 3; do
  docker run --rm --name research-\$n --network none --cpuset-cpus 0-15 --memory 14g \
    --read-only --tmpfs /tmp:rw,noexec,nosuid,mode=1777,size=1g --group-add 2000 \
    -v /srv/dicon/models:/models:ro -v /srv/research:/research \
    -e DICON_HEAT4_ARTIFACT=/models/heat4_int8 -e DICON_SORTFORMER_NEMO=/models/sortformer.nemo \
    -e DICON_THREADS=16 -e HF_HUB_OFFLINE=1 -e TRANSFORMERS_OFFLINE=1 \
    --entrypoint python $image /research/vmconc.py /research/eight-600s.wav /research/out-n\$n.json \$n \
    > /srv/research/log-n\$n.txt 2>&1
done
touch /srv/research/done
RUN
chmod +x /srv/research/run.sh
nohup /srv/research/run.sh >/srv/research/run.log 2>&1 &
echo "started; image ${image##*@}"; cat /srv/research/sha256.txt | awk '{print substr($1,1,16), $2}'
