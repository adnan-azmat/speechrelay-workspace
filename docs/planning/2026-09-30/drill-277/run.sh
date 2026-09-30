#!/bin/bash
# Runs one drill.sh mode on the worker VM by run-command and saves its output
# to <mode>.log here. Only the message text is kept (no resource IDs).
#   run.sh crash | hash | journal <name>
set -euo pipefail
here=$(cd "$(dirname "$0")" && pwd)
mode=${1:?mode}
log="$here/${2:-$mode}.log"
script=$(mktemp)
trap 'rm -f "$script"' EXIT
{ echo '#!/bin/bash'; echo "set -- $mode"; tail -n +2 "$here/drill.sh"; } > "$script"
id=$(az vmss list-instances -g speechrelay-dev -n dicon-workers --query "[0].instanceId" -o tsv)
echo "run-command $mode start $(date -u +%H:%M:%SZ)" | tee "$log"
az vmss run-command invoke -g speechrelay-dev -n dicon-workers --instance-id "$id" \
  --command-id RunShellScript --scripts @"$script" --query "value[0].message" -o tsv | tee -a "$log"
echo "run-command $mode end $(date -u +%H:%M:%SZ)" | tee -a "$log"
