#!/bin/bash
#SBATCH --job-name=n3-conc
#SBATCH --partition=defq
#SBATCH --hint=nomultithread
#SBATCH --mem=0
#SBATCH --exclusive
#SBATCH --time=03:00:00
#SBATCH --output=/home3/adnan/exp/n3-efficiency-20260928/conc-%j.log
# Concurrent sessions per arm, whole node reserved so timing is not contended.
# Usage: sbatch concurrent.sbatch <cores> "<arm>:<fifo>:<update>[:int8] ..." --sessions 1 2
set -euo pipefail
E=/home3/adnan/exp/n3-efficiency-20260928
H=/home3/adnan/repos/SpeechRelay/docs/planning/2026-09-28/n3-efficiency/run/n3conc.py
cd /home3/adnan/repos/SpeechRelay/dicon_serve
git rev-parse HEAD; git status --porcelain
export HF_HUB_OFFLINE=1 TRANSFORMERS_OFFLINE=1 OMP_NUM_THREADS=$1 MKL_NUM_THREADS=$1
export PYTHONPATH=/home3/adnan/repos/SpeechRelay/dicon_serve TMPDIR=$E
PY=/home3/adnan/data/TS_ASR/session_tail/artifact/run-13969/venv/bin/python
cores=$1; arms=$2; shift 2
for spec in $arms; do
  IFS=: read -r arm fifo update int8 <<< "$spec"
  $PY $H --cores "$cores" --arm "$arm" --fifo "$fifo" --update "$update" ${int8:+--diar-int8} "$@"
done
