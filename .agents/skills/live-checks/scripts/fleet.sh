#!/usr/bin/env bash
# Open, check and close a production fleet window, following dicon_serve
# docs/OPERATING_WINDOW.md. Standing rule: whoever opens the window closes it
# and reports the hours; ingress raises public reachability only while up.
#
#   fleet.sh status            capacity of both scale sets
#   fleet.sh open              scale both tiers to 1 and wait for /ready 200
#   fleet.sh images            running containers and their image digests
#   fleet.sh timer <minutes>   safety net: close after <minutes> (run it in the
#                              background; kill it when you close yourself)
#   fleet.sh logs <out-dir>    save worker logs (they die with the instance)
#   fleet.sh close             ingress first, then workers; confirm 0 and 530
set -euo pipefail
RG=speechrelay-dev
DICON="$(cd -P "$(dirname "${BASH_SOURCE[0]}")" && cd ../../../.. && pwd)/dicon_serve"
PY=${SPEECHRELAY_PYTHON:-python3}
now() { date -u +%H:%M:%SZ; }

status() { az vmss list -g "$RG" --query "[].{name:name,capacity:sku.capacity}" -o tsv; }

case "${1:-}" in
  status) status ;;
  open)
    echo "scale requested $(now)"
    az vmss scale -g "$RG" -n dicon-workers --new-capacity 1 --no-wait
    az vmss scale -g "$RG" -n dicon-ingress --new-capacity 1 --no-wait
    # Measured 95 s to 3 min 10 s: the worker loads the model and warms up.
    for _ in $(seq 1 90); do
      code=$(curl -s -o /dev/null -w "%{http_code}" --max-time 10 https://api.speechrelay.online/ready || true)
      if [ "$code" = 200 ]; then echo "ready $(now)"; exit 0; fi
      timeout 10 tail -f /dev/null || true
    done
    echo "not ready after 15 min (last $code); close the window" >&2
    exit 1
    ;;
  images)
    id=$(az vmss list-instances -g "$RG" -n dicon-workers --query "[0].instanceId" -o tsv)
    az vmss run-command invoke -g "$RG" -n dicon-workers --instance-id "$id" \
      --command-id RunShellScript --query "value[0].message" -o tsv \
      --scripts "docker ps --format '{{.Names}} {{.Status}}'; docker inspect --format '{{.Name}} {{.Config.Image}}' \$(docker ps -q)"
    ;;
  timer)
    timeout "$(( ${2:?minutes} * 60 ))" tail -f /dev/null || true
    echo "safety timer fired $(now)"
    exec "$0" close
    ;;
  logs) "$DICON/scripts/capture_worker_logs.sh" "$RG" "${2:?out-dir}" ;;
  close)
    az vmss scale -g "$RG" -n dicon-ingress --new-capacity 0 -o none
    az vmss scale -g "$RG" -n dicon-workers --new-capacity 0 -o none
    echo "closed $(now)"
    status
    for set in dicon-workers dicon-ingress; do
      echo "$set instances: $(az vmss list-instances -g "$RG" -n "$set" --query 'length(@)' -o tsv)"
    done
    (cd "$DICON" && "$PY" scripts/readiness_probe.py --window closed >/dev/null && echo "probe closed: pass")
    ;;
  *) sed -n '2,13p' "$0"; exit 2 ;;
esac
