#!/bin/bash
cd /srv/research
ls -la --time-style=+%H:%M:%S out-*.json done 2>/dev/null | awk '{print $6, $7}'
for f in out-*.json; do [ -f "$f" ] && python3 -c "
import json;r=json.load(open('$f'))
print('$f', r['status'], r.get('error_type',''), str(r.get('error',''))[:200], {k:r.get(k) for k in ('compute_s_per_audio_s','queue_p50','queue_p99','queue_max','slope_s_per_s','first_minute_median','last_minute_median','end_step_s','words','peak_rss_gb','n3_dense','cpu_model')})"; done
tail -c 600 log-n*.txt 2>/dev/null | grep -iE 'error|traceback|killed' | head -5
docker ps --format '{{.Names}} {{.Status}}'
