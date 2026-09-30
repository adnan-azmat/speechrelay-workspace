#!/bin/bash
# #277: after both drills, two concurrent 120 s sessions (one per worker) show
# that both workers still transcribe after their model files were re-copied.
#SBATCH --job-name=after-277
#SBATCH --partition=defq
#SBATCH --cpus-per-task=2
#SBATCH --time=00:10:00
#SBATCH --output=/home3/adnan/repos/SpeechRelay/docs/planning/2026-09-30/drill-277/after-drills.log
set -euo pipefail
OUT=/home3/adnan/repos/SpeechRelay/docs/planning/2026-09-30/drill-277
DICON_BEARER="$(cat "$HOME/.cache/speechrelay-live/token")" \
  /home3/adnan/conda-envs/dicon-cpu/bin/python \
  /home3/adnan/repos/SpeechRelay/dicon_serve/scripts/soak_concurrent.py \
  /home3/adnan/data/TS_ASR/long_session_245/clip/mix_2spk_120s.wav \
  --sessions 2 --min-seconds 120 --speakers 8 --record-partials \
  --json "$OUT/after-drills.json"
