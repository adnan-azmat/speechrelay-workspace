set -eu
mkdir -p /srv/dicon/n3-demo
cd /srv/dicon/n3-demo
AZCOPY_AUTO_LOGIN_TYPE=MSI azcopy copy 'https://speechrelayartifacts.blob.core.windows.net/models/review-demo/source.tar' source.tar >azcopy.log 2>&1
tar xf source.tar
curl -fsSL --retry 3 'https://huggingface.co/nvidia/Nemotron-3-Diarization/resolve/f667ed73aee57d40cc39428eb768b4fd87a0a29e/Nemotron-3-Diarization.nemo' -o n3.nemo
printf '%s  n3.nemo\n' 867c53f552998f772e5b5e5c082962ae85ee7ca5669c2bc17d7f615133d4e96d | sha256sum -c -
base=$(docker inspect -f '{{.Image}}' dicon-serve-0)
printf 'FROM %s\nUSER 0\nWORKDIR /opt/dicon_serve\nCOPY pyproject.toml README.md ./\nCOPY dicon_serve ./dicon_serve\nRUN PIP_CONSTRAINT= PIP_BUILD_CONSTRAINT= pip install --no-deps --no-build-isolation .\nUSER 1000\n' "$base" > Dockerfile.review
docker build --network none -f Dockerfile.review -t dicon-n3-demo:9ebdea7 . >build.log 2>&1
echo CANDIDATE_BUILT
docker run --rm --network none --entrypoint python dicon-n3-demo:9ebdea7 -c 'import torch; from dicon_serve.streaming.n3_backend import *; print("torch",torch.__version__); print("N3_IMPORT_OK")'
