#!/bin/bash
#SBATCH --job-name=gpu-heat4
#SBATCH --partition=defq
#SBATCH --gres=gpu:1
#SBATCH --cpus-per-task=8
#SBATCH --hint=nomultithread
#SBATCH --mem=64G
#SBATCH --time=01:30:00
#SBATCH --output=/home3/adnan/exp/gpu-heat4-20260927/run-%j.log
# #256: the served HEAT4 + N3 engine on one GPU (research harness only).
# Usage: sbatch run.sbatch <harness args...>
set -euo pipefail
E=/home3/adnan/exp/gpu-heat4-20260927
cd /home3/adnan/repos/SpeechRelay/dicon_serve
git rev-parse HEAD; git status --porcelain
nvidia-smi --query-gpu=name,memory.total,driver_version --format=csv
export HF_HUB_OFFLINE=1 TRANSFORMERS_OFFLINE=1 OMP_NUM_THREADS=8 MKL_NUM_THREADS=8
export PYTHONPATH=/home3/adnan/repos/SpeechRelay/dicon_serve TMPDIR=$E
/home3/adnan/conda-envs/dicon-cpu/bin/python /home3/adnan/repos/SpeechRelay/docs/planning/2026-09-27/gpu-heat4/gpuheat4.py "$@"
