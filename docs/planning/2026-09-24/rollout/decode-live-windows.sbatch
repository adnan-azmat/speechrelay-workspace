#!/bin/bash
#SBATCH --job-name=dicon-234-tail
#SBATCH --partition=defq
#SBATCH --cpus-per-task=8
#SBATCH --hint=nomultithread
#SBATCH --mem=0
#SBATCH --time=02:00:00
#SBATCH --output=/home3/adnan/data/TS_ASR/session_tail/verify-234/slurm-%j.out
set -uo pipefail
export OMP_NUM_THREADS=8 MKL_NUM_THREADS=8 HF_HUB_OFFLINE=1 TOKENIZERS_PARALLELISM=false
R=/home3/adnan/data/TS_ASR/session_tail/artifact/run-13969
cd /home3/adnan/repos/SpeechRelay/dicon_serve
echo "dicon_serve $(git rev-parse --short HEAD) dirty=$(git status --porcelain -- dicon_serve scripts | wc -l)"
$R/venv/bin/python /home3/adnan/repos/SpeechRelay/docs/planning/2026-09-24/rollout/decode-live-windows.py \
  /home3/adnan/data/TS_ASR/session_tail/live /home3/adnan/data/TS_ASR/session_tail/verify-234/result.json
echo "exit $?"
