from pathlib import Path

import pytest

import workspace_doctor as doctor

ROOT = Path(__file__).resolve().parents[1]

PROMPT = """Continue SpeechRelay in /home3/adnan/repos/SpeechRelay.
Read /home3/adnan/repos/SpeechRelay/AGENTS.md and follow its session
cycle: do the tasks docs/HANDOFF.md names and verify them. Before
finishing, choose the next session's tasks, ask me any questions needed
to unblock them with your recommended option, record my answers and
update the handoff yourself so I can reuse this exact prompt next time."""

VALID = """# Handoff

Last updated: **2026-09-17**

Every session must leave this file true. Decisions: dicon_serve/docs/DECISIONS.md.

## Next session

1. #124 first
2. #136 second

## Pending owner questions

1. A question
"""


def test_real_handoff_satisfies_its_contract():
    assert doctor.handoff_problems((ROOT / "docs" / "HANDOFF.md").read_text()) == []


def test_lessons_stay_short():
    lines = len((ROOT / "docs" / "LESSONS.md").read_text().splitlines())
    assert lines < doctor.HANDOFF_LINE_LIMIT


def test_readme_carries_the_exact_paste_prompt():
    assert PROMPT in (ROOT / "README.md").read_text()


def test_agents_leads_to_the_handoff_and_doctor_and_stays_small():
    agents = ROOT / "AGENTS.md"
    text = agents.read_text()
    assert "docs/HANDOFF.md" in text and "scripts/workspace_doctor.py" in text
    assert agents.stat().st_size < 16384


def test_valid_handoff_has_no_problems():
    assert doctor.handoff_problems(VALID) == []


@pytest.mark.parametrize(
    "broken, expected",
    [
        (VALID.replace("**2026-09-17**", "2026-09-17"), "Last updated"),
        (VALID.replace("**2026-09-17**", "**2026-13-40**"), "Last updated"),
        (VALID.replace("Every session must leave this file true", "Update this"), "contract"),
        (VALID.replace("dicon_serve/docs/DECISIONS.md", "DECISIONS"), "DECISIONS.md"),
        (VALID.replace("2. #136 second\n", ""), "lists 1 tasks"),
        (
            VALID.replace("2. #136 second\n", "".join(f"{n}. #{n} t\n" for n in range(2, 7))),
            "lists 6 tasks",
        ),
        (VALID.replace("## Next session", "## Later"), "no '## Next session'"),
        (VALID + "filler\n" * 300, "keep it under 300"),
    ],
)
def test_each_guard_fails_on_broken_input(broken, expected):
    assert any(expected in problem for problem in doctor.handoff_problems(broken))


def test_fewer_tasks_are_allowed_with_a_reason():
    text = VALID.replace("2. #136 second\n", "Why fewer: only one ready task exists.\n")
    assert doctor.handoff_problems(text) == []
