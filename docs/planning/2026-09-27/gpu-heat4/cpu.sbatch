#!/bin/bash
#SBATCH --job-name=cpu-heat4
#SBATCH --partition=defq
#SBATCH --cpus-per-task=16
#SBATCH --hint=nomultithread
#SBATCH --mem=0
#SBATCH --time=01:30:00
#SBATCH --output=/home3/adnan/exp/gpu-heat4-20260927/cpu-%j.log
# #256 comparison: the served CPU build (torch 2.6.0+cpu venv, pre-quantized
# int8 ASR) on 16 physical cores, same lockstep method as the GPU runs.
set -euo pipefail
E=/home3/adnan/exp/gpu-heat4-20260927
cd /home3/adnan/repos/SpeechRelay/dicon_serve
git rev-parse HEAD; git status --porcelain
export HF_HUB_OFFLINE=1 TRANSFORMERS_OFFLINE=1 OMP_NUM_THREADS=16 MKL_NUM_THREADS=16
export PYTHONPATH=/home3/adnan/repos/SpeechRelay/dicon_serve TMPDIR=$E
/home3/adnan/data/TS_ASR/session_tail/artifact/run-13969/venv/bin/python \
  /home3/adnan/repos/SpeechRelay/docs/planning/2026-09-27/gpu-heat4/gpuheat4.py \
  --mode concurrent --cpu-cores 16 "$@"
