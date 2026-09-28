# Run on a worker VM through `az vmss run-command invoke` (fleet.sh style).
# Prints the admission counters of both workers and each container's peak
# memory. The fleet credential is read from its file and never printed.
for p in 8000 8001; do
  echo "== $p"
  curl -s -o /tmp/m -w "http %{http_code}\n" -H "Authorization: $(head -n1 /etc/dicon/credential)" "http://127.0.0.1:$p/metrics"
  grep -E '^dicon_(sessions_created_total|session_rejections_total|upstream_retry_refusals_total|active_sessions|scheduler_batch_seconds_sum) ' /tmp/m
  rm -f /tmp/m
done
for c in dicon-serve-0 dicon-serve-1; do
  id=$(docker inspect --format '{{.Id}}' "$c" 2>/dev/null) || continue
  echo "$c memory.peak $(cat /sys/fs/cgroup/system.slice/docker-$id.scope/memory.peak 2>/dev/null)"
done
