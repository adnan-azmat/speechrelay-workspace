set -eu
mkdir -p /srv/dicon/heat4-demo /srv/dicon/models/heat4
cd /srv/dicon/heat4-demo
export AZCOPY_AUTO_LOGIN_TYPE=MSI
azcopy copy 'https://speechrelayartifacts.blob.core.windows.net/models/review-demo/source-heat4.tar' source.tar >azcopy-src.log 2>&1
azcopy copy 'https://speechrelayartifacts.blob.core.windows.net/models/review-demo/heat4/heat4.nemo' /srv/dicon/models/heat4/heat4.nemo >azcopy-model.log 2>&1
azcopy copy 'https://speechrelayartifacts.blob.core.windows.net/models/review-demo/heat4/manifest.json' /srv/dicon/models/heat4/manifest.json >azcopy-manifest.log 2>&1
python3 -c "
import hashlib,json
m=json.load(open('/srv/dicon/models/heat4/manifest.json')); h=hashlib.sha256()
with open('/srv/dicon/models/heat4/heat4.nemo','rb') as f:
  for b in iter(lambda:f.read(8<<20),b''): h.update(b)
assert h.hexdigest()==m['sha256'], 'HEAT4 sha mismatch'; print('HEAT4_SHA_OK')"
chmod -R a+rX /srv/dicon/models/heat4
rm -rf src && mkdir src && tar xf source.tar -C src
base=$(python3 -c "import json;print([c for c in json.load(open('/srv/dicon/n3-demo/original-containers.json')) if c['Name']=='/dicon-serve-0'][0]['Image'])")
printf 'FROM %s\nUSER 0\nWORKDIR /opt/dicon_serve\nCOPY pyproject.toml README.md ./\nCOPY dicon_serve ./dicon_serve\nRUN PIP_CONSTRAINT= PIP_BUILD_CONSTRAINT= pip install --no-deps --no-build-isolation .\nUSER 1000\n' "$base" > src/Dockerfile.heat4
docker build --network none -f src/Dockerfile.heat4 -t dicon-heat4-demo:24fe04c src >build.log 2>&1
docker run --rm --network none --entrypoint python dicon-heat4-demo:24fe04c -c 'from dicon_serve.service.heat_engine import HeatStreamingEngine; print("HEAT4_IMPORT_OK")'
