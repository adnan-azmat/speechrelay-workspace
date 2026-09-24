#!/bin/bash
# arm.sh <label> <clip> <seconds> [extra soak args]: the arm, then one session
# right after it to time the host's release of the four slots. Ran on the driver.
set -u
label=$1 clip=$2 secs=$3; shift 3
export DICON_AUTHORIZATION="$(cat ~/soak/cred)"
cd ~/soak
echo "arm_start $(date -u +%FT%T.%3NZ)"
/opt/soak/bin/python soak_concurrent.py "$clip" --url ws://127.0.0.1:8080 --sessions 5 \
  --min-seconds "$secs" --connect-stagger-seconds 1 --json "$label.json" "$@" > "$label.out" 2>&1
echo "arm_end $(date -u +%FT%T.%3NZ) exit=$?"
/opt/soak/bin/python soak_concurrent.py mix_2spk_900s.wav --url ws://127.0.0.1:8080 --sessions 1 \
  --min-seconds 20 --json "$label-after.json" > "$label-after.out" 2>&1
echo "after_end $(date -u +%FT%T.%3NZ) exit=$?"
