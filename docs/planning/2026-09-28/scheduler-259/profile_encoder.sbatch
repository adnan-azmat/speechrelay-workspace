#!/bin/bash
#SBATCH --job-name=prof-259
#SBATCH --partition=defq
#SBATCH --hint=nomultithread
#SBATCH --mem=0
#SBATCH --cpus-per-task=16
#SBATCH --time=00:40:00
#SBATCH --output=/home3/adnan/exp/scheduler-259-20260928/profile-%j.log
set -euo pipefail
cd /home3/adnan/repos/SpeechRelay/dicon_serve
git rev-parse HEAD
export PYTHONPATH=/home3/adnan/repos/SpeechRelay/dicon_serve TMPDIR=/home3/adnan/exp/scheduler-259-20260928
export HF_HUB_OFFLINE=1 TRANSFORMERS_OFFLINE=1 OMP_NUM_THREADS=16 MKL_NUM_THREADS=16
/home3/adnan/data/TS_ASR/session_tail/artifact/run-13969/venv/bin/python /home3/adnan/repos/SpeechRelay/docs/planning/2026-09-28/scheduler-259/profile_encoder.py
