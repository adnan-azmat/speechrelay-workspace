# Skill sources

Adapted skills keep their upstream licence. Full licence texts are in
`licenses/`. When refreshing a skill, compare against the pinned commit, adapt
again, and update the commit here.

| skill | upstream | commit | licence | what was taken |
|---|---|---|---|---|
| systematic-debugging | https://github.com/obra/superpowers/tree/main/skills/systematic-debugging | 5bf4e78011075bcfc0dc295f0724994cd123ee71 | MIT, Copyright (c) 2025 Jesse Vincent — `licenses/superpowers-MIT.txt` | SKILL.md condensed and rewritten for SpeechRelay; `root-cause-tracing.md`, `condition-based-waiting.md`, `defense-in-depth.md`, `find-polluter.sh` copied into `references/` (one dangling example-file sentence removed) |
| verification-before-completion | https://github.com/obra/superpowers/tree/main/skills/verification-before-completion | 5bf4e78011075bcfc0dc295f0724994cd123ee71 | MIT — `licenses/superpowers-MIT.txt` | gate and evidence table, rewritten with SpeechRelay evidence rules |
| webapp-testing | https://github.com/anthropics/skills/tree/main/skills/webapp-testing | 34040c9c568585f6929bedeaad110ad08f079624 | Apache-2.0 — `licenses/anthropic-skills-Apache-2.0.txt` | `scripts/with_server.py` copied unchanged; SKILL.md rewritten for the SpeechRelay sites |
| skill-finder | written here; pattern after https://github.com/vercel-labs/skills (find-skills) | — | workspace | local-index routing only; no network install |
| skill-observer | written here; pattern after "task observer" continuous-improvement skills | — | workspace | proposals go to existing records and owner review |
| speechrelay-ui | https://github.com/pbakaus/impeccable | 83c2c735777c68e30ea536ab9cc97f7843456945 | Apache-2.0 — `speechrelay-ui/LICENSE`, `speechrelay-ui/ATTRIBUTION.md` | condensed reference prose (see its ATTRIBUTION.md) |
| live-checks | written here (2026-09-25, owner request) from session 8–9 scripts | — | workspace | — |
| delegating-lanes | written here (`.claude/skills/delegating-lanes/`) | — | workspace | — |
