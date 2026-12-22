import pytest

import restore_workspace as setup
from conftest import git


def test_restore_preserves_work_and_can_resume(tmp_path, make_repo, monkeypatch):
    source = make_repo(tmp_path / "source")
    workspace = tmp_path / "new machine"
    workspace.mkdir()
    monkeypatch.setattr(setup, "REPOS", ("dicon_serve", "speechrelay-www"))
    monkeypatch.setenv("GIT_CONFIG_COUNT", "1")
    monkeypatch.setenv("GIT_CONFIG_KEY_0", f"url.{source.as_uri()}.insteadOf")
    monkeypatch.setenv("GIT_CONFIG_VALUE_0", "https://github.com/adnan-azmat/speechrelay.git")
    existing = make_repo(workspace / "speechrelay-www")
    draft = existing / "draft"
    draft.write_text("keep")
    setup.restore(workspace)
    setup.restore(workspace)
    assert git(workspace / "dicon_serve", "rev-parse", "HEAD") == git(source, "rev-parse", "HEAD")
    assert draft.read_text() == "keep"


def test_restore_refuses_unrelated_directory(tmp_path):
    (tmp_path / "dicon_serve").mkdir()
    with pytest.raises(SystemExit, match="Left untouched"):
        setup.restore(tmp_path)
