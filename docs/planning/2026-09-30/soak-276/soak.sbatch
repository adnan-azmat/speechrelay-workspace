#!/bin/bash
# #276: one 3600 s HEAT4 session on image cux through api.speechrelay.online,
# with the client on a compute node rather than the shared login node.
# The token file is written by `live.mjs token-file` (mode 600) and never printed.
#SBATCH --job-name=soak-276
#SBATCH --partition=defq
#SBATCH --cpus-per-task=4
#SBATCH --hint=nomultithread
#SBATCH --time=01:20:00
#SBATCH --output=/home3/adnan/repos/SpeechRelay/docs/planning/2026-09-30/soak-276/soak-3600s.log
set -euo pipefail
OUT=/home3/adnan/repos/SpeechRelay/docs/planning/2026-09-30/soak-276
echo "node $(hostname) start $(date -u +%FT%TZ)"
DICON_BEARER="$(cat "$HOME/.cache/speechrelay-live/token")" \
  /home3/adnan/conda-envs/dicon-cpu/bin/python \
  /home3/adnan/repos/SpeechRelay/dicon_serve/scripts/soak_concurrent.py \
  /home3/adnan/data/TS_ASR/long_session_245/clip/mix_2spk_3600s.wav \
  --sessions 1 --min-seconds 3600 --speakers 8 --record-partials \
  --json "$OUT/soak-3600s.json"
echo "end $(date -u +%FT%TZ)"
