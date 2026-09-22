# Make the shared transcript illustration demonstrate turns and overlap

## Outcome and evidence

A visitor understands why speaker-separated transcription is useful by reading a
recognizable conversation with repeat turns and an explicitly overlapping passage.
Owner feedback, 2026-09-22, requests this and removal of “Recorded example”, with
three people and different colours suggested. Recorded in core DECISIONS.

At www `1ca0fa9`, `src/design/transcript-replay.tsx` exports two single turns,
Mara/Jon, with no returning speaker or simultaneous passage. Word delays derive
solely from turn index; React keys are speaker/word strings, which are unsuitable
for repeating speakers or words. `transcript-replay.module.css` already uses
speaker tokens; tokens include a third accessible tone in paper and ink modes.
The component appears on www `/` and play `/` (play `f02dbfd`) through pinned
vendor copies. Follow-up to closed #178/#115, not a new brand or live model demo.

## Scope and chosen approach

Producer: speechrelay-www. Own the shared component/CSS, focused replay tests,
home call site if needed and vendor manifest rehash. Consumers: one subsequent
pin update in all four site consumers using the established vendor script, plus
play's call site and exact old-caption assertions. Do not edit consumer design
files by hand. Serialize after #204/#205/#210; no unrelated shared-file edits.
No inference, timestamps, audio playback, API activation or new model claims.

Use a data model with stable unique turn IDs, speaker IDs/names and explicit
optional overlap-group IDs. Assign speaker tone by identity, not turn index.
Keep server-rendered content and CSS-only optional reveal; do not add a runtime
animation dependency or streaming/network operation. Word keys use turn ID and
word index. Screen readers receive each utterance exactly once in chronological
order, including a textual explanation of overlap. Colour is supplementary.

Use this authored conversation, with variant-specific third turn:

- Mara: “Can we move the interview to Thursday?”
- Jon: “Thursday works. I can book the room.”
- An overlapping group, labelled “Speaking at the same time”: Mara says
  “After lunch?” while Jon says “Around two?”
- Three-person marketing variant: Noor says “Two works for me. I’ll send the invite.”
- Two-person playground variant: Mara says “Two works. I’ll send the invite.”
- Jon: “Great, see you then.”

Replace the visible caption with “Conversation transcript”. Mark the illustration
honestly as authored, without claiming it is recorded or measured model output.
For the three-person marketing variant include adjacent concise copy:
“Illustrative conversation. The free playground supports two speakers.”
The playground uses the two-person variant so its example matches its current
limit. No change to the actual speaker entitlement or future four-speaker offer.

Layout: compact sequence of rule-marked turns, consistent speaker labels and
existing speaker colour tokens. The overlap group has one shared textual label
and visibly grouped utterances; at 375px stack them within that group, not an
ambiguous normal sequence. At 768/1440 they may sit side by side inside the
single group. Avoid horizontal scrolling, chat bubbles, avatars or timestamps.
Supporting prose must not overwhelm the conversation. No “Recorded example”
text remains. No controls, loading or remote-error states are invented for a
static illustration. If revealed, overlapping utterances start together and
reduced-motion/no-JS show all content immediately.

## Acceptance and verification

Names/tone remain consistent when speakers return; overlap is explicit visually
and in accessible text without relying on colour, animation or spatial position.
The marketing variant has three names and the playground variant two. Authored
content cannot be mistaken for the visitor’s microphone result or API availability.

Use `.agents/skills/speechrelay-ui/SKILL.md` flow, copy, adaptation and critique
references and `src/design/DESIGN_PRINCIPLES.md`. Personally inspect www home and
play idle/signed-out/terminal illustrations at 375/768/1440, paper and ink,
reduced motion and no-JS. Keyboard order must remain unaffected. Check full
content visibility and no duplicate accessible utterances or React key warnings.

Producer: `pnpm format:check`, `pnpm lint`, `pnpm typecheck`, `pnpm test`,
`pnpm build`, `pnpm check-bundle`, `pnpm text-hygiene`, `pnpm doctor`.
Run `node scripts/vendor-pin.mjs rehash` after producer edits. After its reviewed
commit, use `node scripts/vendor-pin.mjs update --supplier ../speechrelay-www`
in each consumer, then their vendor verification and existing full check sets.
Play also runs `pnpm test:e2e`; revise obsolete caption selectors to the new
accessible illustration name without dropping working-region ordering checks.

## Dependencies, review and completion evidence

Producer commit must precede consumer pinning. This session retains its no-commit
boundary, so do not manufacture a pin to uncommitted content or claim consumers
updated. No owner product question remains; normal release/storage gates remain.
Medium, bounded frontend capability; www reviewer plus consumer regression review.
P2: improves first-visit comprehension broadly; follows current reliability work.
Attach exact producer/consumer SHAs and pin ordering, checks, screenshots and
critique, accessible output verification, and local versus deployed status.
