#!/bin/bash
# Polls the public /ready once a second and prints only changes, so a drill's
# effect on the path users take is on record. Stop it with kill.
last=""
while true; do
  code=$(curl -s -o /dev/null -w '%{http_code}' --max-time 3 https://api.speechrelay.online/ready)
  [ "$code" != "$last" ] && echo "$(date -u +%H:%M:%SZ) /ready $code" && last=$code
  sleep 1
done
