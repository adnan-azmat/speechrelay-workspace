#!/bin/bash
# #279: the idle close with late pieces dropped (core 72ca03a), replayed on
# one clip per job (WAV) through the served HEAT4 config; arm idle13 is the
# committed engine.
#SBATCH --job-name=idle-279
#SBATCH --partition=defq
#SBATCH --hint=nomultithread
#SBATCH --mem=0
#SBATCH --cpus-per-task=8
#SBATCH --time=02:00:00
#SBATCH --output=/home3/adnan/exp/idle-279-20260930/replay-%j.log
set -euo pipefail
cd /home3/adnan/repos/SpeechRelay/dicon_serve
git rev-parse HEAD; git status --porcelain -- dicon_serve
OUT=/home3/adnan/exp/idle-279-20260930
export PYTHONPATH=$PWD TMPDIR=$OUT HF_HUB_OFFLINE=1 TRANSFORMERS_OFFLINE=1 OMP_NUM_THREADS=8 MKL_NUM_THREADS=8
PY=/home3/adnan/data/TS_ASR/session_tail/artifact/run-13969/venv/bin/python
H=/home3/adnan/repos/SpeechRelay/docs/planning/2026-09-30/idle-279/replay.py
$PY $H --arm idle13 --wav $WAV --out $OUT/$(basename $WAV .wav)-idle13-$SLURM_JOB_ID.json
