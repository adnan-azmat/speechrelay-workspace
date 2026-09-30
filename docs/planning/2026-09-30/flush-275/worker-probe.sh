#!/bin/bash
# #275: install on a worker VM (az vmss run-command). At shutdown this unit's
# ExecStop serves the host's unit states on port 9099 until the power goes, so
# a poller on the ingress VM sees when each unit stopped and when Azure cut the
# VM. Ordered after the network so it stops (and stops answering) only when
# Azure kills the machine or TimeoutStopSec runs out.
set -euo pipefail
cat > /usr/local/sbin/grace-probe-serve <<'PY'
#!/usr/bin/python3
import http.server, subprocess, time
UNITS = ["dicon-serve@0", "dicon-serve@1", "dicon-spool-flush", "dicon-content-ship", "docker"]
class H(http.server.BaseHTTPRequestHandler):
    def do_GET(self):
        states = subprocess.run(["systemctl", "is-active", *UNITS], capture_output=True, text=True).stdout.split()
        spool = subprocess.run("ls /var/lib/dicon/content | wc -l", shell=True, capture_output=True, text=True).stdout.strip()
        body = (f"{time.time():.1f} " + " ".join(f"{u}={s}" for u, s in zip(UNITS, states)) + f" spool={spool}\n").encode()
        self.send_response(200); self.end_headers(); self.wfile.write(body)
    def log_message(self, *args):
        pass
http.server.HTTPServer(("0.0.0.0", 9099), H).serve_forever()
PY
chmod 755 /usr/local/sbin/grace-probe-serve
cat > /etc/systemd/system/grace-probe.service <<'UNIT'
[Unit]
Description=Measure the shutdown grace a scale-in gives this VM (#275)
After=network-online.target network.target
Wants=network-online.target

[Service]
Type=oneshot
RemainAfterExit=yes
ExecStart=/bin/true
ExecStop=/usr/local/sbin/grace-probe-serve
TimeoutStopSec=900
UNIT
systemctl daemon-reload
systemctl start grace-probe.service
systemctl is-active grace-probe.service dicon-spool-flush.service
hostname -I | awk '{print $1}'
