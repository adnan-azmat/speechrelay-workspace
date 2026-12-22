#!/bin/bash
# #278: after the drill, three concurrent 120 s sessions on two workers: two
# must complete (one per worker) and the third must be refused `overload`
# through #82's retry (both workers full), unchanged by the connect timeout.
#SBATCH --job-name=after-278
#SBATCH --partition=defq
#SBATCH --cpus-per-task=2
#SBATCH --time=00:10:00
#SBATCH --output=/home3/adnan/repos/SpeechRelay/docs/planning/2026-09-30/ingress-278/after.log
set -euo pipefail
OUT=/home3/adnan/repos/SpeechRelay/docs/planning/2026-09-30/ingress-278
DICON_BEARER="$(cat "$HOME/.cache/speechrelay-live/token")" \
  /home3/adnan/conda-envs/dicon-cpu/bin/python \
  /home3/adnan/repos/SpeechRelay/dicon_serve/scripts/soak_concurrent.py \
  /home3/adnan/data/TS_ASR/long_session_245/clip/mix_2spk_120s.wav \
  --sessions 3 --min-seconds 120 --speakers 8 --record-partials \
  --json "$OUT/after.json"
