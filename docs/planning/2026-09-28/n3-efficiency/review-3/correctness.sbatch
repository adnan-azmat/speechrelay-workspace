#!/bin/bash
#SBATCH --partition=defq
#SBATCH --hint=nomultithread
#SBATCH --mem=0
#SBATCH --cpus-per-task=2
#SBATCH --time=00:20:00
#SBATCH --output=/home3/adnan/exp/astra-review3-20260928/correctness-%j.log
set -euo pipefail
export PYTHONPATH=/home3/adnan/exp/astra-review3-20260928/snapshot
export TMPDIR=/home3/adnan/exp/astra-review3-20260928/tmp
export PYTHONDONTWRITEBYTECODE=1 HF_HUB_OFFLINE=1 TRANSFORMERS_OFFLINE=1
export OMP_NUM_THREADS=2 MKL_NUM_THREADS=2
cd /home3/adnan/exp/astra-review3-20260928/snapshot
/home3/adnan/data/TS_ASR/session_tail/artifact/run-13969/venv/bin/python /home3/adnan/repos/SpeechRelay/docs/planning/2026-09-28/n3-efficiency/review-3/correctness.py
/home3/adnan/data/TS_ASR/session_tail/artifact/run-13969/venv/bin/python -m pytest tests/test_cpu_fast_paths.py tests/test_heat_integration.py -q -p no:cacheprovider --basetemp=/home3/adnan/exp/astra-review3-20260928/pytest-tmp
