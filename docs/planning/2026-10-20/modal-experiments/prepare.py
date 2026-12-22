"""Export only committed runtime files, including every Docker COPY input."""

import io
import json
import re
import subprocess
import tarfile
from pathlib import Path

workspace = Path(__file__).resolve().parents[4]
core = workspace / "dicon_serve"
context = Path("/tmp/speechrelay-modal-20261020")
context.mkdir(exist_ok=True)
revision = subprocess.check_output(["git", "-C", str(core), "rev-parse", "HEAD"], text=True).strip()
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
(Path(__file__).parent / "source.json").write_text(json.dumps({
    "core_revision": revision, "source": "git archive; no untracked files or credentials",
    "context": str(context), "paths": paths,
}, indent=2) + "\n")
print("Prepared committed source", revision)
