#!/bin/bash
#SBATCH --job-name=lat337
#SBATCH --partition=defq
#SBATCH --hint=nomultithread
#SBATCH --mem=0
#SBATCH --exclusive
#SBATCH --time=04:00:00
#SBATCH --output=/home3/adnan/repos/SpeechRelay/docs/planning/2026-10-07/latency-337/slurm-results/run-%j.log
# #337 latency arms, every arm in one job on one node. Usage:
#   sbatch arms.sbatch <cores> <start> <limit> [--arms ...]
set -euo pipefail
E=/home3/adnan/exp/latency-337-20261007
mkdir -p "$E"
cd /home3/adnan/repos/SpeechRelay/dicon_serve
git rev-parse HEAD; git status --porcelain
export HF_HUB_OFFLINE=1 TRANSFORMERS_OFFLINE=1 OMP_NUM_THREADS=$1 MKL_NUM_THREADS=$1
export PYTHONPATH=/home3/adnan/repos/SpeechRelay/dicon_serve TMPDIR=$E
PY=/home3/adnan/data/TS_ASR/session_tail/artifact/run-13969/venv/bin/python
cores=$1; start=$2; limit=$3; shift 3
$PY /home3/adnan/repos/SpeechRelay/docs/planning/2026-10-07/latency-337/slurm/lat_arms.py \
  --cores "$cores" --start "$start" --limit "$limit" "$@"
