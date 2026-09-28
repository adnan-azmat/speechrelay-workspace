# Run on the worker VM through `az vmss run-command invoke` after the soak.
# Which worker created which session, and when the host's ship units ran.
for c in dicon-serve-0 dicon-serve-1; do
  echo "== $c"
  docker logs --since 3h "$c" 2>&1 | grep -E '"event":"session\.(created|completed)"' | cut -c1-220
done
echo "== ship units (epoch unit event)"
journalctl -u dicon-usage-ship.service -u dicon-content-ship.service --since "-2h" -o short-unix --no-pager \
  | grep -E "Started|Finished|Deactivated|Consumed" | awk '{printf "%d %s %s %s\n", $1, $3, $4, $5}' | cut -c1-80
