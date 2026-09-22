# Compact conversation redesign

Owner rejected the long animated transcript as too explanatory and requested a
complete rethink: one simple, modern, self-explanatory example. This supersedes
repeat-turn/six-utterance presentation, not product speaker limits or identity.

Design: one short question then two simultaneous short replies, a compact split
composition, named speaker waveform marks, streamed words and one icon playback
control. A small Demo label identifies authored content; no explanatory paragraphs.
Marketing has three speakers; playground has two with the last reply attributed
to Mara. Keep a concise marketing playground-limit footnote.

Owned: www src/design/transcript-replay.*, tests/transcript-replay.test.tsx,
page assertion; consumer pins and playground selectors/assertions; decision,
standing and handoff records. No other page layout, legal, auth or serving changes.

Acceptance: substantially shorter at mobile/desktop; simultaneous waveform/word
activity visibly demonstrates overlap; output retains serif/name colour semantics;
no layout shift, dependencies, network/audio or unmeasured claims. Full readable
static/no-JS/reduced-motion/print content; keyboard pause/resume/replay and focus.

Use speechrelay-ui references flow-planning, copy-clarity, responsive-adaptation,
screenshot-critique. Inspect 375/768/1440 paper/ink, exercise controls/preference
switching, run repo checks/bundle and playground fixture suite. Separate reviewer
pass against www .claude/agents/reviewer.md. Producer commit precedes one consumer
re-pin each. Existing publication permission applies. No owner question needed.
