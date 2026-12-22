"""Export only committed runtime files, including every Docker COPY input."""

import io
import json
import re
import subprocess
import tarfile
from pathlib import Path

workspace = Path(__file__).resolve().parents[4]
core = workspace / "dicon_serve"
context = Path("/tmp/speechrelay-startup-20261020")
context.mkdir(exist_ok=True)
revision = "04883c84369f093d46f8a6a3fd66bbf9167d9d77"
paths = ["dicon_serve", "pyproject.toml", "README.md", "LICENSE", "NOTICE",
         "constraints-linux-py310.txt", "pip-bootstrap-requirements.txt", "docker/Dockerfile"]
archive = subprocess.check_output(["git", "-C", str(core), "archive", revision, *paths])
with tarfile.open(fileobj=io.BytesIO(archive)) as tar:
    tar.extractall(context)
docker = (context / "docker/Dockerfile").read_text().split("# Explicit local/CI target.")[0]
(context / "Dockerfile.cpu").write_text(docker + "\nUSER 0\nENTRYPOINT []\n")
constraints = re.sub(r" --hash=sha256:[a-f0-9]+", "", (context / "constraints-linux-py310.txt").read_text())
constraints = constraints.replace("torch==2.6.0+cpu", "torch==2.6.0+cu124")
constraints = constraints.replace("torchaudio==2.6.0+cpu", "torchaudio==2.6.0+cu124")
Path("/tmp/speechrelay-modal-gpu-constraints.txt").write_text(constraints)
target = context / "dicon_serve/streaming/n3_private/transformer_encoder.py"
text = target.read_text()
assert text.count('and x.device.type == "cpu"') == 1
target.write_text(text.replace('and x.device.type == "cpu"', 'and x.device.type in ("cpu", "cuda")'))
print("Prepared isolated research source", revision)
