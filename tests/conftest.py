import subprocess
import sys
from pathlib import Path

import pytest

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "scripts"))

GIT = ["git", "-c", "user.name=test", "-c", "user.email=test@example.com"]


def git(repo: Path, *args: str) -> str:
    return subprocess.run(
        [*GIT, "-C", str(repo), *args], check=True, capture_output=True, text=True
    ).stdout.strip()


@pytest.fixture
def make_repo():
    def _make(path: Path, branch: str = "main", manifest: bool = True) -> Path:
        path.mkdir(parents=True)
        git(path, "init", "-q")
        git(path, "symbolic-ref", "HEAD", f"refs/heads/{branch}")
        if manifest:
            (path / ".speechrelay").mkdir()
            (path / ".speechrelay" / "manifest.json").write_text('{"default_branch": "main"}\n')
            git(path, "add", ".speechrelay/manifest.json")
        git(path, "commit", "-q", "--allow-empty", "-m", "init")
        return path

    return _make
