#!/bin/bash
# Runs local_burst.py against the new and the old ingress config (#82).
# Usage: srun -p defq -c 4 --time=10 bash run_local.sh <dicon_serve checkout> <cache dir>
set -euo pipefail
here=$(cd "$(dirname "$0")" && pwd)
core=$1 cache=$2
export PYTHONPATH=$core
for c in new old; do
  work=$(mktemp -d)
  echo "== $c config on $(hostname)"
  /home3/adnan/conda-envs/dicon-cpu/bin/python "$here/local_burst.py" \
    "$cache/nginx-env/bin/nginx" "$cache/$c.conf" "$work"
  rm -rf "$work"
done
