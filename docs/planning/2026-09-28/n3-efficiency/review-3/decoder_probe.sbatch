#!/bin/bash
#SBATCH --partition=defq
#SBATCH --hint=nomultithread
#SBATCH --mem=0
#SBATCH --cpus-per-task=16
#SBATCH --exclusive
#SBATCH --time=00:30:00
#SBATCH --output=/home3/adnan/exp/astra-review3-20260928/decoder-%j.log
set -euo pipefail
export PYTHONPATH=/home3/adnan/exp/astra-review3-20260928/snapshot
export TMPDIR=/home3/adnan/exp/astra-review3-20260928/tmp
export PYTHONDONTWRITEBYTECODE=1 HF_HUB_OFFLINE=1 TRANSFORMERS_OFFLINE=1
export OMP_NUM_THREADS=16 MKL_NUM_THREADS=16
cd /home3/adnan/exp/astra-review3-20260928/snapshot
/home3/adnan/data/TS_ASR/session_tail/artifact/run-13969/venv/bin/python /home3/adnan/repos/SpeechRelay/docs/planning/2026-09-28/n3-efficiency/review-3/decoder_probe.py
