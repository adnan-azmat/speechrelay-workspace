#!/bin/bash
#SBATCH --job-name=heat4-int8-score
#SBATCH --partition=defq
#SBATCH --cpus-per-task=8
#SBATCH --hint=nomultithread
#SBATCH --mem=0
#SBATCH --time=00:45:00
#SBATCH --output=/home3/adnan/exp/heat4-int8-artifact-20260927/score-%j.log
# Re-score the pre-quantized artifact on session 17's 24 held-out windows,
# same eight-core layout as the load-time int8 jobs 15841/15851/15852.
set -euo pipefail
E=/home3/adnan/exp/heat4-int8-artifact-20260927
cd /home3/adnan/repos/SpeechRelay/dicon_serve
export HF_HUB_OFFLINE=1 TRANSFORMERS_OFFLINE=1 OMP_NUM_THREADS=8 MKL_NUM_THREADS=8
export PYTHONPATH=/home3/adnan/repos/SpeechRelay/dicon_serve TMPDIR=$E
/home3/adnan/data/TS_ASR/session_tail/artifact/run-13969/venv/bin/python \
  /home3/adnan/repos/SpeechRelay/docs/planning/2026-09-27/heat4-int8-artifact/quality.py \
  --arm heat4 --prequant $E/heat4_int8 --start "$1" --limit "$2"
