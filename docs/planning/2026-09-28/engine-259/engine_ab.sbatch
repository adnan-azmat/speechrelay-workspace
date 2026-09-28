#!/bin/bash
#SBATCH --job-name=eng-259
#SBATCH --partition=defq
#SBATCH --hint=nomultithread
#SBATCH --mem=0
#SBATCH --cpus-per-task=16
#SBATCH --exclusive
#SBATCH --time=01:30:00
#SBATCH --output=/home3/adnan/exp/engine-259-20260928/engine-%j.log
# #259: per-call overhead cuts, fresh process per arm, whole node reserved.
set -euo pipefail
cd /home3/adnan/repos/SpeechRelay/dicon_serve
git rev-parse HEAD; git status --porcelain
export PYTHONPATH=/home3/adnan/repos/SpeechRelay/dicon_serve TMPDIR=/home3/adnan/exp/engine-259-20260928
export HF_HUB_OFFLINE=1 TRANSFORMERS_OFFLINE=1 OMP_NUM_THREADS=16 MKL_NUM_THREADS=16
PY=/home3/adnan/data/TS_ASR/session_tail/artifact/run-13969/venv/bin/python
H=/home3/adnan/repos/SpeechRelay/docs/planning/2026-09-28/engine-259/engine_ab.py
i=0
for arm in ${ARMS:-base bit pw pw bit base}; do
  i=$((i+1)); REPEAT=$i $PY $H --arm $arm --seconds "${SECONDS_OF_AUDIO:-60}"
done
