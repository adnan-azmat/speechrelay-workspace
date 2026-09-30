#!/bin/bash
#SBATCH --job-name=held-274
#SBATCH --partition=defq
#SBATCH --hint=nomultithread
#SBATCH --mem=0
#SBATCH --cpus-per-task=8
#SBATCH --time=02:00:00
#SBATCH --output=/home3/adnan/exp/held-274-20260930/replay-%j.log
# #274: per-word publication lag, the committed engine against idle-close arms.
set -euo pipefail
cd /home3/adnan/repos/SpeechRelay/dicon_serve
git rev-parse HEAD; git status --porcelain -- dicon_serve
OUT=/home3/adnan/exp/held-274-20260930
export PYTHONPATH=$PWD TMPDIR=$OUT HF_HUB_OFFLINE=1 TRANSFORMERS_OFFLINE=1 OMP_NUM_THREADS=8 MKL_NUM_THREADS=8
PY=/home3/adnan/data/TS_ASR/session_tail/artifact/run-13969/venv/bin/python
H=/home3/adnan/repos/SpeechRelay/docs/planning/2026-09-30/held-274/replay.py
for wav in $OUT/turns.wav /home3/adnan/data/TS_ASR/long_session_245/clip/mix_2spk_120s.wav; do
  for arm in ${ARMS:-base idle6 idle10 idle13}; do
    $PY $H --arm $arm --wav $wav --out $OUT/$(basename $wav .wav)-$arm-$SLURM_JOB_ID.json
  done
done
