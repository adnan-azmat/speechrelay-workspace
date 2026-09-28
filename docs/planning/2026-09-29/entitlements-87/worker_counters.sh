# Run on the worker VM through `az vmss run-command invoke`. Prints each
# worker's admission, entitlement and ownership counters. The fleet
# credential is read from its file and never printed.
for p in 8000 8001; do
  echo "== $p"
  curl -s -o /tmp/m -w "http %{http_code}\n" -H "Authorization: $(head -n1 /etc/dicon/credential)" "http://127.0.0.1:$p/metrics"
  grep -E '^dicon_(sessions_created_total|session_rejections_total|entitlement_rejections_total|session_ownership_rejections_total|active_sessions) ' /tmp/m
  rm -f /tmp/m
done
