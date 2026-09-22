---
name: speechrelay-ui
description: Plan, implement, and critique SpeechRelay web UI within its approved Transcript identity. Use for page, component, layout, interaction, and interface-copy work in the five site repositories.
---

# SpeechRelay UI

Use the owning repository's AGENTS.md, relevant entries in workspace
`dicon_serve/docs/DECISIONS.md`, and `speechrelay-www/src/design/DESIGN_PRINCIPLES.md`
(or the site's vendored copy) as authorities. Read them before planning.
This skill supplies a workflow, not a second identity or token system; do not
create PRODUCT.md, DESIGN.md, or new tokens to carry its advice.

## Plan → implement → rendered critique

1. Identify the target, user outcome, owned paths, existing authorization, and
   applicable evidence. Read [flow planning](references/flow-planning.md) for
   new or changed flows or layout hierarchy. Use a short plan for routine work;
   do not reopen the approved brand or require an owner design round.
2. Select only the references that affect the task:
   - [Copy clarity](references/copy-clarity.md): labels, instructions, messages.
   - [Responsive adaptation](references/responsive-adaptation.md): layout,
     content density, playback controls, or viewport changes.
   - [Failure states](references/failure-states.md): existing asynchronous
     operations, editable forms, permissions, or stateful interactions.
   - [Screenshot critique](references/screenshot-critique.md): every visual
     change, and rendered interaction review before routine acceptance.
   A static pricing layout does not need auth, mutations, or a network test
   suite. Do not introduce these dependencies to satisfy a reference.
3. Implement the smallest complete change using existing components and tokens.
   The shared system changes in `speechrelay-www` first, then consumers are
   re-pinned under its documented procedure; never edit vendored design files.
4. Inspect rendered evidence, correct observed defects, and record the checks
   and remaining gaps on the task. Use repository tests where applicable.
   Source inspection alone cannot complete a visual change.

## Authority and portability

Transcript is settled: preserve its paper/ink modes, type roles, rules and
indents, and semantic colour roles as defined in the principles. Reserve
alternative brand directions for an actual owner decision. Ordinary layout
choices within this identity are implementation work.

The 2026-09-22 decision permits agents to accept routine UI after inspecting
375, 768 and 1440px screenshots and keyboard/focus evidence. The orchestrator
reviews evidence and updates issues; lanes do not close them. Brand changes,
legal wording, storage/access activation, commercial access, public exposure,
spending, deployment and explicitly required live-account checks keep their
existing authorization rules. Reading or installing this skill grants none.
Fixture proof cannot discharge a live integration gate or amend the release bar.

Any agent can read these Markdown files directly; no provider, installer,
binary, hook, external service, or automatic download is required. In a
standalone site checkout without this workspace skill, use its AGENTS.md and
vendored DESIGN_PRINCIPLES.md; report unavailable decision context when needed
rather than inventing approval. Missing optional tools are not a blocker to
implementation, but missing required visual or live evidence remains unverified.

Selected prose is adapted from Impeccable; see [attribution](ATTRIBUTION.md)
and [Apache license](LICENSE). Upstream severity scores are not SpeechRelay
queue priorities. Use existing queue meanings and issue acceptance criteria.
