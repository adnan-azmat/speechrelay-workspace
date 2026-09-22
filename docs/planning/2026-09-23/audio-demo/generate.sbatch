#!/bin/bash
#SBATCH --job-name=sr-demo-audio
#SBATCH --partition=defq
#SBATCH --cpus-per-task=4
#SBATCH --mem=0
#SBATCH --time=00:15:00
#SBATCH --output=/home3/adnan/repos/SpeechRelay/docs/planning/2026-09-23/audio-demo/generation.log
set -euo pipefail
export OMP_NUM_THREADS=4 MKL_NUM_THREADS=4 HF_HUB_DISABLE_IMPLICIT_TOKEN=1
/home3/adnan/.cache/speechrelay-audio/venv/bin/python /home3/adnan/repos/SpeechRelay/docs/planning/2026-09-23/audio-demo/generate.py
