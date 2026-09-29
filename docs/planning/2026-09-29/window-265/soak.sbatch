#!/bin/bash
# #265: two concurrent 1200 s HEAT4 sessions through api.speechrelay.online, so
# both workers are busy across four 5-minute ship runs. Client on a compute
# node (LESSONS: the login-node client caused the first #261 stalls). The
# token file comes from `live.mjs token-file` (mode 600) and is never printed.
#SBATCH --job-name=soak-265
#SBATCH --partition=defq
#SBATCH --cpus-per-task=4
#SBATCH --hint=nomultithread
#SBATCH --time=00:30:00
#SBATCH --output=/home3/adnan/repos/SpeechRelay/docs/planning/2026-09-29/window-265/soak-1200s-2sessions.log
set -euo pipefail
OUT=/home3/adnan/repos/SpeechRelay/docs/planning/2026-09-29/window-265
echo "node $(hostname) start $(date -u +%FT%TZ)"
DICON_BEARER="$(cat "$HOME/.cache/speechrelay-live/token")" \
  /home3/adnan/conda-envs/dicon-cpu/bin/python \
  /home3/adnan/repos/SpeechRelay/dicon_serve/scripts/soak_concurrent.py \
  /home3/adnan/data/TS_ASR/long_session_245/clip/mix_2spk_3600s.wav \
  --sessions 2 --min-seconds 1200 --speakers 8 --record-partials \
  --json "$OUT/soak-1200s-2sessions.json"
echo "end $(date -u +%FT%TZ)"
