#!/bin/bash
# new-worker.sh <old-name> <new-name>: delete the old worker VM, create the next
# one on fresh hardware, install the production image and layout, and hand its
# credential to the driver. Prints no secret.
set -euo pipefail
OLD=$1 NEW=$2
RG=sr-capacity-5253
S=/tmp/claude-1079/-home3-adnan-repos-SpeechRelay/212067bd-bef5-4b90-bcdb-76e3018a20db/scratchpad/cap
SSH="ssh -i $HOME/.ssh/id_ed25519 -o IdentitiesOnly=yes -o StrictHostKeyChecking=accept-new -o ConnectTimeout=20"
D=diconops@20.219.130.178
$SSH $D 'mkdir -p ~/soak' >/dev/null
if ! az vm show -g $RG -n "$NEW" -o none 2>/dev/null; then
  az vm delete -g $RG -n "$OLD" --yes -o none
  echo "$(date -u +%T) deleted $OLD"
  az vm create -g $RG -n "$NEW" --image Canonical:0001-com-ubuntu-server-jammy:22_04-lts-gen2:latest \
    --size Standard_F16als_v6 --vnet-name capnet --subnet s1 --nsg "" --public-ip-sku Standard \
    --admin-username diconops --ssh-key-values ~/.ssh/id_ed25519.pub --os-disk-size-gb 64 --storage-sku Premium_LRS -o none 2>/dev/null
fi
PRIV=$(az vm show -g $RG -n "$NEW" -d --query privateIps -o tsv)
PUB=$(az vm show -g $RG -n "$NEW" -d --query publicIps -o tsv)
echo "$(date -u +%T) $NEW private=$PRIV"
W=diconops@$PUB
for _ in $(seq 1 30); do $SSH $W true 2>/dev/null && break; sleep 5; done
umask 077
az acr login -n speechrelayacr --expose-token --query accessToken -o tsv 2>/dev/null > $S/acr.token
$SSH $W 'sudo install -m 600 /dev/stdin /root/acr.token' < $S/acr.token
$SSH $W 'sudo install -m 600 /dev/stdin /root/models.sas' < $S/models.sas
$SSH $W 'sudo install -m 700 /dev/stdin /root/worker-setup.sh' < $S/worker-setup.sh
$SSH $W 'cat > sampler.sh; chmod +x sampler.sh' < $S/sampler.sh
$SSH $W 'sudo /root/worker-setup.sh'
$SSH $W 'sudo apt-get install -y -q sysstat >/dev/null 2>&1; nohup sudo ./sampler.sh > stats.log 2>&1 &'
$SSH $W 'sudo head -n1 /etc/dicon/credential' | $SSH $D 'umask 077; cat > ~/soak/cred'
$SSH $D "sudo sed -i 's/server [0-9.]*:8000;/server $PRIV:8000;/; s/server [0-9.]*:8001;/server $PRIV:8001;/' /etc/nginx/conf.d/speech-relay.conf && sudo nginx -t 2>/dev/null && sudo systemctl reload nginx && grep 'server 10' /etc/nginx/conf.d/speech-relay.conf"
echo "$(date -u +%T) $NEW ready public=$PUB"
