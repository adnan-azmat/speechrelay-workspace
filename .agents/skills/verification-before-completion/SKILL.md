---
name: verification-before-completion
description: Use before saying any SpeechRelay work is done, fixed or passing — before committing, pushing, moving an issue to status:review or closing it, or accepting a delegated lane's report. Requires fresh command output that proves the exact claim.
---

# Verification before completion

Adapted from obra/superpowers (MIT); see `../SOURCES.md`.

**No claim without fresh evidence from this session.** "Should pass", "looks
right" and an agent's own success report are not evidence.

## The gate

1. Name the command or observation that proves the claim.
2. Run it in full, now.
3. Read the whole output: exit code, failure count, skipped tests, warnings.
4. State the result that the output shows, with the evidence. If it shows less
   than you hoped, report the actual state.

## What proves what

| claim | needs | not enough |
|---|---|---|
| tests pass | the repository's test command, 0 failures | an earlier run, a subset |
| build works | the build command, exit 0 | lint or typecheck passing |
| bug fixed | the original symptom reproduced, now gone | code changed |
| regression test | it fails with the fix reverted, passes with it | it passes once |
| UI change accepted | inspected screenshots at 375, 768 and 1440px plus keyboard and focus evidence | reading the source |
| live behaviour | a check against the deployed service or real account | a fake store, fixture or offline test |
| lane finished | your own read of the diff and rerun of its checks | the lane's report |
| issue acceptance met | each acceptance criterion checked one by one | tests passing |
| CI green | the run on the pushed commit | local checks |

Each repository's `AGENTS.md` names its checks; a repository's session doctor
records a receipt. Use those, not a guess.

## Reporting

Say what was measured and what was not. Mark deployed versus local state.
Never state an unmeasured number or describe offline evidence as a live proof.
