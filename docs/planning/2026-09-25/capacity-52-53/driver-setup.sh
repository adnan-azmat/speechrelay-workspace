#!/bin/bash
# #52/#53 driver: production's ingress nginx (least_conn over the worker's two
# ports, deploy/azure/cloud-init-ingress.yaml) plus the soak client. Run as root.
set -euo pipefail
WORKER_IP=${1:?worker private ip}
export DEBIAN_FRONTEND=noninteractive
apt-get update -q >/dev/null
apt-get install -y -q nginx python3-venv libsndfile1 sysstat >/dev/null
cat >/etc/nginx/conf.d/speech-relay.conf <<EOF
map \$http_upgrade \$connection_upgrade {
  default upgrade;
  '' close;
}
upstream speech_relay_workers {
  least_conn;
  server $WORKER_IP:8000;
  server $WORKER_IP:8001;
}
server {
  listen 127.0.0.1:8080;
  server_name _;
  location / {
    proxy_http_version 1.1;
    proxy_set_header Host \$host;
    proxy_set_header Upgrade \$http_upgrade;
    proxy_set_header Connection \$connection_upgrade;
    proxy_buffering off;
    proxy_read_timeout 3600s;
    proxy_send_timeout 3600s;
    proxy_pass http://speech_relay_workers;
  }
}
EOF
nginx -t 2>/dev/null && systemctl reload nginx
if [ ! -x /opt/soak/bin/python ]; then
  python3 -m venv /opt/soak
  /opt/soak/bin/pip install -q numpy==2.2.6 soundfile==0.13.1 websockets==15.0.1
fi
echo "driver ready"
