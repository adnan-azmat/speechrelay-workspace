#!/bin/bash
# #337: one 120 s two-speaker HEAT4 session through api.speechrelay.online,
# client on a compute node. Usage: sbatch run.sbatch <label> (cuy or new).
# The token file is written by `live.mjs token-file` (mode 600) and never printed.
#SBATCH --job-name=lat-337
#SBATCH --partition=defq
#SBATCH --cpus-per-task=4
#SBATCH --hint=nomultithread
#SBATCH --time=00:15:00
#SBATCH --output=/home3/adnan/repos/SpeechRelay/docs/planning/2026-10-07/latency-337/%x-%j.log
set -euo pipefail
OUT=/home3/adnan/repos/SpeechRelay/docs/planning/2026-10-07/latency-337
LABEL=${1:?label}
echo "label $LABEL node $(hostname) start $(date -u +%FT%TZ)"
DICON_BEARER="$(cat "$HOME/.cache/speechrelay-live/token")" \
  /home3/adnan/conda-envs/dicon-cpu/bin/python \
  /home3/adnan/repos/SpeechRelay/dicon_serve/scripts/soak_concurrent.py \
  /home3/adnan/data/TS_ASR/long_session_245/clip/mix_2spk_120s.wav \
  --sessions 1 --min-seconds 120 --speakers 8 --record-partials \
  --json "$OUT/session-$LABEL.json"
echo "end $(date -u +%FT%TZ)"
