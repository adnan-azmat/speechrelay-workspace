#!/bin/bash
#SBATCH --job-name=asr-eff
#SBATCH --partition=defq
#SBATCH --hint=nomultithread
#SBATCH --mem=0
#SBATCH --time=03:00:00
#SBATCH --output=/home3/adnan/exp/asr-efficiency-20260928/run-%j.log
# N3 efficiency arms, one after another in one job so every arm shares a node
# and the same physical cores. Usage:
#   sbatch --cpus-per-task=<cores> rest.sbatch <cores> "<asr-arm>:<n3-arm>:<fifo>:<update>[:int8] ..." <harness args...>
set -euo pipefail
E=/home3/adnan/exp/asr-efficiency-20260928
H=/home3/adnan/repos/SpeechRelay/docs/planning/2026-09-28/n3-efficiency/run/rest_quality.py
cd /home3/adnan/repos/SpeechRelay/dicon_serve
git rev-parse HEAD; git status --porcelain
export HF_HUB_OFFLINE=1 TRANSFORMERS_OFFLINE=1 OMP_NUM_THREADS=$1 MKL_NUM_THREADS=$1
export PYTHONPATH=/home3/adnan/repos/SpeechRelay/dicon_serve TMPDIR=$E
PY=/home3/adnan/data/TS_ASR/session_tail/artifact/run-13969/venv/bin/python
cores=$1; arms=$2; shift 2
for spec in $arms; do
  IFS=: read -r asr arm fifo update int8 <<< "$spec"
  $PY $H --cores "$cores" --asr-arm "$asr" --arm "$arm" --fifo "$fifo" --update "$update" ${int8:+--diar-int8} "$@"
done
