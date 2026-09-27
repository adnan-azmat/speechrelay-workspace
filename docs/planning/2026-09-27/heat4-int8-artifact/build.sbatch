#!/bin/bash
#SBATCH --job-name=heat4-int8-build
#SBATCH --partition=defq
#SBATCH --cpus-per-task=16
#SBATCH --hint=nomultithread
#SBATCH --mem=0
#SBATCH --time=01:00:00
#SBATCH --output=/home3/adnan/exp/heat4-int8-artifact-20260927/build-%j.log
# Build the pre-quantized HEAT4 int8 artifact (#251) with the torch 2.6.0+cpu
# venv that matches the worker image, x86 engine like se_dicon_int8.
set -euo pipefail
E=/home3/adnan/exp/heat4-int8-artifact-20260927
cd /home3/adnan/repos/SpeechRelay/dicon_serve
export HF_HUB_OFFLINE=1 TRANSFORMERS_OFFLINE=1 OMP_NUM_THREADS=16 MKL_NUM_THREADS=16
export PYTHONPATH=/home3/adnan/repos/SpeechRelay/dicon_serve TMPDIR=$E
git rev-parse HEAD; git status --porcelain
/home3/adnan/data/TS_ASR/session_tail/artifact/run-13969/venv/bin/python scripts/build_prequant_artifact.py \
  --nemo /home3/adnan/exp/DiCoN_refine20260925/artifacts/heat4/heat4.nemo \
  --out $E/heat4_int8 --engine x86 --heat4
