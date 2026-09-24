"""Guards for the workspace skills: agents discover them by frontmatter and route by the index."""
import re
from pathlib import Path

import pytest

ROOT = Path(__file__).resolve().parents[1]
SKILLS = ROOT / ".agents" / "skills"
SKILL_DIRS = sorted(p.parent for p in SKILLS.glob("*/SKILL.md"))


def frontmatter(path: Path) -> dict:
    text = path.read_text()
    match = re.match(r"---\n(.*?)\n---\n", text, re.S)
    assert match, f"{path} has no YAML frontmatter"
    return dict(line.split(": ", 1) for line in match.group(1).splitlines() if ": " in line)


def test_skills_exist():
    assert len(SKILL_DIRS) >= 5


@pytest.mark.parametrize("skill", SKILL_DIRS, ids=lambda p: p.name)
def test_frontmatter_names_the_folder_and_describes_the_trigger(skill):
    meta = frontmatter(skill / "SKILL.md")
    assert meta.get("name") == skill.name
    # Agents choose a skill from its description alone; the spec caps it at 1024 characters.
    assert 40 <= len(meta.get("description", "")) <= 1024


@pytest.mark.parametrize("skill", SKILL_DIRS, ids=lambda p: p.name)
def test_relative_links_resolve(skill):
    for target in re.findall(r"\]\(([^)#:]+)\)", (skill / "SKILL.md").read_text()):
        assert (skill / target).exists(), f"{skill.name} links to missing {target}"


def test_index_lists_every_skill_and_only_real_ones():
    index = (SKILLS / "README.md").read_text()
    for skill in SKILL_DIRS:
        assert f"({skill.name}/SKILL.md)" in index, f"{skill.name} missing from index"
    for target in re.findall(r"\]\(([^)]+/SKILL\.md)\)", index):
        assert (SKILLS / target).exists(), f"index links to missing {target}"


def test_every_skill_has_a_recorded_source():
    sources = (SKILLS / "SOURCES.md").read_text()
    for skill in SKILL_DIRS:
        assert re.search(rf"^\| {re.escape(skill.name)}\b", sources, re.M), skill.name
    for commit in re.findall(r"\|\s*([0-9a-f]{7,40})\s*\|", sources):
        assert len(commit) == 40, "pin full upstream commits"
    for licence in re.findall(r"`(licenses/[^`]+)`", sources):
        assert (SKILLS / licence).exists()


def test_claude_symlinks_point_at_workspace_skills():
    for link in (ROOT / ".claude" / "skills").iterdir():
        if link.is_symlink():
            assert (link / "SKILL.md").exists(), f"broken skill link {link.name}"
