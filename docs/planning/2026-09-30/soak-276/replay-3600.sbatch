#!/bin/bash
# #276: are the soak's split words the idle word close's (#274)? Replays the
# 3600 s clip through the engine offline with the committed idle close
# (idle13) and without it (base), using #274's replay.py and its fragment count.
#SBATCH --job-name=split-276
#SBATCH --partition=defq
#SBATCH --hint=nomultithread
#SBATCH --mem=0
#SBATCH --cpus-per-task=8
#SBATCH --time=02:00:00
#SBATCH --output=/home3/adnan/exp/split-276-20260930/replay-%j.log
set -euo pipefail
cd /home3/adnan/repos/SpeechRelay/dicon_serve
git rev-parse HEAD; git status --porcelain -- dicon_serve
OUT=/home3/adnan/exp/split-276-20260930
export PYTHONPATH=$PWD TMPDIR=$OUT HF_HUB_OFFLINE=1 TRANSFORMERS_OFFLINE=1 OMP_NUM_THREADS=8 MKL_NUM_THREADS=8
PY=/home3/adnan/data/TS_ASR/session_tail/artifact/run-13969/venv/bin/python
H=/home3/adnan/repos/SpeechRelay/docs/planning/2026-09-30/held-274/replay.py
WAV=/home3/adnan/data/TS_ASR/long_session_245/clip/mix_2spk_3600s.wav
$PY $H --arm $ARM --wav $WAV --out $OUT/mix_2spk_3600s-$ARM-$SLURM_JOB_ID.json
