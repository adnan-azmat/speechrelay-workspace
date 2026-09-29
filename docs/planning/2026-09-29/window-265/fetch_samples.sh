#!/bin/bash
# Usage: fetch_samples.sh <out-file>. Pulls /var/tmp/sr265/samples.txt from the
# worker VM in pieces (run-command returns at most about 4 KB of output).
set -euo pipefail
out=${1:?out-file}
id=$(az vmss list-instances -g speechrelay-dev -n dicon-workers --query "[0].instanceId" -o tsv)
rc() { az vmss run-command invoke -g speechrelay-dev -n dicon-workers --instance-id "$id" \
  --command-id RunShellScript --scripts "$1" --query "value[0].message" -o tsv | sed -n '/^\[stdout\]$/,/^\[stderr\]$/p' | sed '1d;$d'; }
n=$(rc "gzip -9c /var/tmp/sr265/samples.txt | base64 -w0 > /var/tmp/sr265/s.b64; wc -c < /var/tmp/sr265/s.b64" | tr -d '[:space:]')
echo "base64 bytes: $n" >&2
: > "$out.b64"
for ((at = 1; at <= n; at += 3500)); do
  rc "cut -c$at-$((at + 3499)) /var/tmp/sr265/s.b64" | tr -d '\n' >> "$out.b64"
done
base64 -d "$out.b64" | gunzip > "$out"
rm -f "$out.b64"
wc -l "$out" >&2
