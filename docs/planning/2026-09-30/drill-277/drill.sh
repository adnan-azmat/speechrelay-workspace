#!/bin/bash
# #277: drill two core RUNBOOKS.md incidents on a worker VM, by run-command.
#
#   drill.sh crash   docker kill dicon-serve-1; time the unit's restart, the
#                    re-provisioning and the return of worker 1's /ready,
#                    while checking worker 0's /ready every second
#   drill.sh hash    flip one byte of the smallest file SHA256SUMS lists,
#                    run the host check exactly as start-dicon does, then kill
#                    worker 1 and see whether its restart heals the file
#   drill.sh journal worker 1's journal since the drill began (tail only)
#
# Output stays small because run-command returns only about the last 4 KB.
# No session may be open: the drills take worker 1 down on purpose.
set -uo pipefail
MODELS=/srv/dicon/models
now() { date -u +%H:%M:%S.%3NZ; }
ms() { echo $(( $(date +%s%N) / 1000000 )); }
since() { local d=$(( $(ms) - t0 )); printf '%d.%d' $((d / 1000)) $(((d % 1000) / 100)); }
ready() { curl -s -o /dev/null -w '%{http_code}' --max-time 2 "http://127.0.0.1:$1/ready"; }

# Kill worker 1, then watch until it is ready again (at most 10 minutes).
# Prints a line only when something changes, so a long wait stays short.
kill_and_watch() {
  echo "before: w0=$(ready 8000) w1=$(ready 8001) unit=$(systemctl is-active dicon-serve@1) restarts=$(systemctl show -p NRestarts --value dicon-serve@1)"
  t0=$(ms)
  echo "kill $(now)"
  docker kill dicon-serve-1 >/dev/null
  last="" w0_bad=0
  for _ in $(seq 1 600); do
    w0=$(ready 8000) w1=$(ready 8001)
    [ "$w0" = 200 ] || w0_bad=$((w0_bad + 1))
    unit=$(systemctl is-active dicon-serve@1)
    state="unit=$unit w1=$w1 container=$(docker inspect --format '{{.State.Health.Status}}' dicon-serve-1 2>/dev/null || echo absent)"
    if [ "$state" != "$last" ]; then
      printf '+%ss %s w0=%s\n' "$(since)" "$state" "$w0"
      last=$state
    fi
    [ "$w1" = 200 ] && break
    sleep 1
  done
  printf 'ready again after %ss; seconds w0 was not 200: %d; restarts=%s\n' \
    "$(since)" "$w0_bad" "$(systemctl show -p NRestarts --value dicon-serve@1)"
}

case "${1:-}" in
  crash)
    date -u "+%F %T UTC" > /run/drill-277-since
    kill_and_watch
    ;;
  hash)
    date -u "+%F %T UTC" > /run/drill-277-since
    cd "$MODELS" || exit 1
    target=$(awk '{print $2}' SHA256SUMS | sed 's/^\*//' | while read -r f; do stat -c '%s %n' "$f"; done | sort -n | head -1 | cut -d' ' -f2-)
    size=$(stat -c %s "$target")
    offset=$((size / 2))
    before=$(sha256sum "$target" | cut -c1-16)
    orig=$(dd if="$target" bs=1 skip="$offset" count=1 2>/dev/null | od -An -tu1 | tr -d ' ')
    printf "\\$(printf '%03o' $(( (orig + 1) % 256 )))" | dd of="$target" bs=1 seek="$offset" count=1 conv=notrunc 2>/dev/null
    echo "corrupted $target ($size bytes) at byte $offset: sha256 ${before}… -> $(sha256sum "$target" | cut -c1-16)…"
    echo "host check as start-dicon runs it:"
    (sha256sum -c SHA256SUMS 2>&1; echo "exit=$?") | grep -v ': OK$'
    cd /
    kill_and_watch
    cd "$MODELS" && echo "after restart: sha256 $(sha256sum "$target" | cut -c1-16)… mtime $(stat -c %y "$target" | cut -c1-19)"
    (sha256sum -c SHA256SUMS 2>&1; echo "exit=$?") | grep -v ': OK$'
    ;;
  journal)
    journalctl -u dicon-serve@1 --since "$(cat /run/drill-277-since)" --no-pager -o short-iso \
      | grep -E 'systemd|Final Job Status|Number of (File Transfers|Transfers)|Total Number|Elapsed Time|: FAILED|WARNING|OK$|credential|registry|Login Succeeded|Status: |worker\.(ready|start)|Traceback|Error' \
      | grep -v ': OK$' | cut -c1-200 | tail -c 3500
    ;;
  *) sed -n '2,13p' "$0"; exit 2 ;;
esac
