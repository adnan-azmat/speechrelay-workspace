#!/bin/bash
#SBATCH --job-name=n3-int8
#SBATCH --partition=defq
#SBATCH --hint=nomultithread
#SBATCH --mem=0
#SBATCH --time=01:00:00
#SBATCH --output=/home3/adnan/exp/n3-int8-20260927/run-%j.log
# #255: both N3 precisions in one job, so each pair shares a node and CPU.
# Usage: sbatch --cpus-per-task=<cores> run.sbatch <cores> <harness args...>
set -euo pipefail
E=/home3/adnan/exp/n3-int8-20260927
H=/home3/adnan/repos/SpeechRelay/docs/planning/2026-09-27/n3-int8/n3int8.py
cd /home3/adnan/repos/SpeechRelay/dicon_serve
git rev-parse HEAD; git status --porcelain
export HF_HUB_OFFLINE=1 TRANSFORMERS_OFFLINE=1 OMP_NUM_THREADS=$1 MKL_NUM_THREADS=$1
export PYTHONPATH=/home3/adnan/repos/SpeechRelay/dicon_serve TMPDIR=$E
PY=/home3/adnan/data/TS_ASR/session_tail/artifact/run-13969/venv/bin/python
cores=$1; shift
$PY $H --cores "$cores" "$@"
$PY $H --cores "$cores" --diar-int8 "$@"
