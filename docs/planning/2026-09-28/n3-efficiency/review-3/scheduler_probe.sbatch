#!/bin/bash
#SBATCH --partition=defq
#SBATCH --hint=nomultithread
#SBATCH --mem=0
#SBATCH --cpus-per-task=16
#SBATCH --exclusive
#SBATCH --time=00:40:00
#SBATCH --output=/home3/adnan/exp/astra-review3-20260928/scheduler-%j.log
set -euo pipefail
export PYTHONPATH=/home3/adnan/exp/astra-review3-20260928/snapshot
export TMPDIR=/home3/adnan/exp/astra-review3-20260928/tmp
export PYTHONDONTWRITEBYTECODE=1 HF_HUB_OFFLINE=1 TRANSFORMERS_OFFLINE=1
export OMP_NUM_THREADS=16 MKL_NUM_THREADS=16
cd /home3/adnan/exp/astra-review3-20260928/snapshot
REVIEW_PY=/home3/adnan/data/TS_ASR/session_tail/artifact/run-13969/venv/bin/python
REVIEW_HARNESS=/home3/adnan/repos/SpeechRelay/docs/planning/2026-09-28/n3-efficiency/review-3/scheduler_probe.py
$REVIEW_PY "$REVIEW_HARNESS" --mode direct
$REVIEW_PY "$REVIEW_HARNESS" --mode scheduler
$REVIEW_PY "$REVIEW_HARNESS" --mode scheduler --phase .16
$REVIEW_PY "$REVIEW_HARNESS" --mode scheduler --phase .16 --wait-ms 1
$REVIEW_PY "$REVIEW_HARNESS" --mode scheduler --phase .16 --threads 12
