"""Check tracked workspace evidence without echoing matched secrets in CI."""

import subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]


def test_no_signed_urls_or_complete_service_keys():
    pattern = r"([?&]|%26)sig(=|%3D)[a-zA-Z0-9%+/]{25,}|srk_[a-z2-7]{16}_[a-z2-7]{32}"
    result = subprocess.run(
        ["git", "grep", "-IlEi", pattern, "--", "."],
        cwd=ROOT, capture_output=True, text=True,
    )
    assert result.returncode == 1, result.stdout or "Could not check public files"
