---
name: systematic-debugging
description: Use when a test fails, a build or CI job breaks, or a SpeechRelay service or site behaves unexpectedly, before proposing any fix. Finds the root cause first, tests one hypothesis at a time, and stops to question the design after three failed fixes.
---

# Systematic debugging

Adapted from obra/superpowers (MIT); see `../SOURCES.md`.

**No fix without a root cause.** A change that makes the symptom disappear
without an explanation is not a fix.

## 1. Investigate

1. Read the whole error: stack trace, file, line, exit code, CI log.
2. Reproduce it reliably and write down the exact steps. If you cannot, gather
   more evidence instead of guessing.
3. Check what changed: `git log -p -- <paths>`, dependency bumps, re-pinned
   design files, environment and deployment differences.
4. Across component boundaries (browser → Next.js route → Neon; client →
   `dicon_serve` WebSocket → model worker; CI → build → deploy), log what enters
   and leaves each boundary once, then investigate only the layer that breaks.
   Never log secret values; log whether they are set.
5. For a bad value deep in a call stack, trace it back to where it originates:
   read [root-cause tracing](references/root-cause-tracing.md).

## 2. Compare

Find similar code that works, in the same or a sibling repository, and list
every difference between it and the broken code. Do not dismiss any difference
as irrelevant before testing it.

## 3. One hypothesis at a time

State "X is the cause because Y". Make the smallest change that tests it and
change one variable. If it fails, form a new hypothesis; do not stack fixes.
Say plainly when you do not understand something.

## 4. Fix

1. Write a failing test or a one-off reproduction first.
2. Make one fix at the source, without unrelated clean-up.
3. Verify with the `verification-before-completion` skill.
4. **After three failed fixes, stop.** Each fix exposing a new problem elsewhere
   points to a design problem. Write down what you tried and raise it with the
   owner or on the issue before a fourth attempt.

## SpeechRelay specifics

- Model, benchmark and container reproductions run through Slurm, never on the
  login node (`dicon_serve/AGENTS.md`).
- A flaky test or a timing failure: replace fixed sleeps with polling on the
  real condition — read [condition-based waiting](references/condition-based-waiting.md).
- After the root cause is fixed, consider validation at more than one layer —
  read [defense in depth](references/defense-in-depth.md).
- A test that leaves files or state behind: `references/find-polluter.sh`
  bisects the test files to find it.
- An environmental or external cause is a finding only after the steps above.
  Record what you checked on the issue.
