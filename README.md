# SpeechRelay workspace

The folder every SpeechRelay coding session starts from. It holds the session
workflow and handoff for six repositories, which are checked out inside it and
ignored by this repository's git.

## Start a session

Open any coding agent in `/home3/adnan/repos/SpeechRelay` and paste the same
prompt every time:

```text
Continue SpeechRelay in /home3/adnan/repos/SpeechRelay.
Read /home3/adnan/repos/SpeechRelay/AGENTS.md and follow its session
cycle: do the tasks docs/HANDOFF.md names and verify them. Before
finishing, choose the next session's tasks, ask me any questions needed
to unblock them with your recommended option, record my answers and
update the handoff yourself so I can reuse this exact prompt next time.
```

The session does its tasks, picks the next session's tasks, asks you what it
needs, and updates `docs/HANDOFF.md`. You never write a recap.

## Set up on a new machine

```bash
git clone https://github.com/adnan-azmat/speechrelay-workspace.git SpeechRelay
cd SpeechRelay
git clone https://github.com/adnan-azmat/speechrelay.git dicon_serve
for r in speechrelay-www speechrelay-control speechrelay-play speechrelay-docs speechrelay-status; do
  git clone "https://github.com/adnan-azmat/$r.git" "$r"
done
python scripts/workspace_doctor.py
```

Then change the path in the prompt above to the new location.
