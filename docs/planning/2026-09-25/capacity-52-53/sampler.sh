#!/bin/bash
# Host CPU and per-container memory every 30 s, for the capacity arms.
while true; do
  echo "== $(date -u +%FT%TZ) cpu_idle=$(mpstat 1 1 | awk '/Average/ {print $NF}')"
  docker stats --no-stream --format '{{.Name}} cpu={{.CPUPerc}} mem={{.MemUsage}}'
  sleep 29
done
