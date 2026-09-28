#!/bin/bash
#SBATCH --job-name=sched-259
#SBATCH --partition=defq
#SBATCH --hint=nomultithread
#SBATCH --mem=0
#SBATCH --cpus-per-task=16
#SBATCH --exclusive
#SBATCH --time=02:30:00
#SBATCH --output=/home3/adnan/exp/scheduler-259-20260928/sched-%j.log
# #259: old vs new scheduler and decoder, two sessions through the real
# Scheduler, ABBA order, fresh process per run, whole node reserved.
set -euo pipefail
cd /home3/adnan/repos/SpeechRelay/dicon_serve
git rev-parse HEAD; git status --porcelain
export PYTHONPATH=/home3/adnan/repos/SpeechRelay/dicon_serve TMPDIR=/home3/adnan/exp/scheduler-259-20260928
export HF_HUB_OFFLINE=1 TRANSFORMERS_OFFLINE=1 OMP_NUM_THREADS=16 MKL_NUM_THREADS=16
PY=/home3/adnan/data/TS_ASR/session_tail/artifact/run-13969/venv/bin/python
H=/home3/adnan/repos/SpeechRelay/docs/planning/2026-09-28/scheduler-259/sched_ab.py
for phase in 0.16 0; do
  i=0
  for arm in old new new old; do
    i=$((i+1)); REPEAT=$i $PY $H --mode scheduler --arm $arm --phase $phase --seconds "${SECONDS_OF_AUDIO:-120}"
  done
done
