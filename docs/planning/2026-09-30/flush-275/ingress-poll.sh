#!/bin/bash
# #275: run on the ingress VM with the worker's private IP as $1. Polls the
# worker's shutdown probe once a second into the journal of unit grace-poll.
set -euo pipefail
systemd-run --unit grace-poll /bin/bash -c "while true; do echo \"\$(date -u +%H:%M:%S.%N | cut -c1-12) \$(curl -s -m 1 http://$1:9099/ || echo no-answer)\"; sleep 1; done"
systemctl is-active grace-poll
