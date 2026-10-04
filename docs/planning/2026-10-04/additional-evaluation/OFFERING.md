# Offering and developer journey evaluation

Read-only evaluation on 2026-10-04. Product sources were not changed. This lane
reviewed marketing, playground introductory copy and public documentation,
their repository instructions, the SpeechRelay UI skill and design principles,
and the relevant owner decisions. The open and closed issue snapshots supplied
by the orchestrator were checked. This is source review and two extracted-code
transport probes, not rendered, production or live-worker proof.

## Recommended candidates

### O1 — Tell visitors that transcription supports English before they spend free use

**Suggested priority: P2; repositories: www and play.**

Observation: the docs Limits page explicitly says English only and no language
field (`speechrelay-docs/src/lib/content/limits.ts:46`). The owner's 2026-09-25
decision accepts that limitation (`dicon_serve/docs/DECISIONS.md:502–511`).
Neither marketing nor playground source has an English/language notice: a
case-insensitive source search found no such copy. The homepage description
and action note (`speechrelay-www/src/lib/content.ts:24–38`), available feature
statements (`:68–81`) and pricing offer (`src/lib/pricing.ts:25–35`) describe
speech generally. Playground instructions (`speechrelay-play/src/app/static-sections.tsx:15–36`)
tell visitors to talk, without naming the supported language.

Inference: a visitor evaluating a non-English conversation can sign in, permit
the microphone and spend finite free use before discovering that the input is
unsupported. This is a working journey with a poor expectation boundary;
there is no measured evidence of actual affected visitors.

Proposed outcome: state English support in concise non-legal copy beside the
try/start journey, visible before microphone permission and token issuance.
Use the established limitation, without making accuracy claims or adding a
language selector. Keep availability, speaker counts, retention, consent and
API access rules intact. Coordinate with #300/#301 if their layout edits touch
the same introductory text, but do not fold this requirement into a composition
ticket silently.

Required evidence: render homepage/pricing and signed-out/signed-in playground
entry at 375/768/1440; verify that the limitation is readable before Start and
does not obscure sign-in or focus. Existing content-policy checks must pass.
No live inference or unsupported-language benchmark is needed to establish the
copy change. Do not edit owner-approved legal/consent wording.

Overlap: #35 closed with English disclosure on docs Limits; this extends the
same accepted fact to evaluation entry, rather than reopening #35 or publishing
an accuracy page. #170 covers instructions/account presence, not language.
#304 covers wide homepage composition. No open issue in the supplied snapshot
owns this expectation gap.

### O2 — Make the displayed browser PCM helper respect the audio message and queue bounds

**Suggested priority: P2; repository: docs.**

Observation: Quickstart promises a helper that accepts caller-supplied PCM
chunks (`speechrelay-docs/src/lib/content/quickstart.ts:75–91`). Its
`sendAudio` serializes an arbitrary nonempty Int16Array into one message
(`src/lib/examples/quickstart-client.ts:130–145`). `transcribePcm` sends all
chunks as quickly as the iterable yields (`:173–177`). It neither splits
messages nor paces a buffered iterable, and the adjacent caller instructions
do not require a paced producer or impose a maximum chunk size. In contrast,
the WAV example explicitly sends one second each second and explains the
two-second message/eight-second queue bounds (`content/quickstart.ts:43–48`;
`content/limits.ts:26–28`).

Measured offline probe: the actual exported source was evaluated with
`node:vm` and a fake WebSocket, with a single ten-second Int16Array passed to
`transcribePcm`. After `session.accepted`, its binary message was **320000
bytes**, compared with the documented default maximum **64000 bytes**. The
probe records outgoing bytes; it does not claim a live server rejected them.
Source also establishes that an ordinary array of small chunks drains
immediately without a pacing await.

Proposed outcome: developers copying this higher-level helper can send buffered
PCM without immediately violating the published input contract. Split at
whole-sample boundaries and pace according to audio duration, or explicitly
make the low-level API caller-paced while providing a bounded/paced
`transcribePcm` example. Preserve ready/finish/dispose semantics, partial and
authoritative final text, and credential handling. Add no SDK or capture stack.

Required evidence: execute the exact displayed source against the existing
fake transport. Test a chunk beyond two seconds, a buffered iterable exceeding
eight seconds, ordinary paced capture, empty input and disposal while pacing.
Assert message sizes, virtual-time pacing, sample preservation and no sends
after disposal; run docs checks. Inspect copied Quickstart at all three widths
and keyboard-copy feedback. A live test, if later run under existing authority,
must be labelled separately from this deterministic contract proof.

Overlap: closed #208 made the helper executable and corrected final/gap
handling; its contract requires caller PCM but does not constrain its chunk
size or rate. This is a follow-up supported by a new input-boundary probe, not
a request to redo #208. Closed #180/#230 concern presentation and task-first
onboarding. Open #26 owns SDKs, which are outside this bounded example fix.
Open #289 concerns core serving instructions/Compose, not the public browser
helper.

### O3 — Stop the runnable WAV quickstart on terminal transport failure

**Suggested priority: P2; repository: docs.**

Observation: the WAV script's upload interval is scoped inside the acceptance
handler (`speechrelay-docs/src/lib/examples/quickstart-wav.ts:39–53`) and is
only cleared once the whole file has been sent. Error events only print a
message (`:56–57`); `onclose` only prints a close code (`:61–62`). It does not
validate a normal `session.completed` reason, set a failure exit status or
release the interval when the transport terminates. Its existing tests cover
normal sends and input format rejection, not these failure paths
(`speechrelay-docs/tests/quickstart-wav.test.ts:67–102`).

Measured offline probe: evaluated the displayed script in `node:vm` with a
synthetic ten-second WAV and fake timer/socket; accepted the session and
delivered close **1006** before the next tick. **Zero intervals were cleared**;
the next interval tick attempted **one more binary send**. This proves the
cleanup failure at the fake transport boundary. Actual Node closed-socket
behaviour and process exit require separate verification.

Inference: a copied script can keep reading/sending through its remaining
timer after a failed stream, and its ordinary diagnostics do not give a caller
or automation a trustworthy success/failure outcome. No production failure
frequency was measured.

Proposed outcome: the first runnable integration stops upload promptly on
server error, abnormal close or cancellation, preserves finals already printed
and exits unsuccessfully when normal completion was not confirmed. Keep
normal end-of-stream success and no automatic retries. A small shared terminal
cleanup path should own the interval and transport rather than grow a second
full SDK. A bounded acceptance/finalization wait may be considered within this
same lifecycle scope if implementation evidence shows an unresolved wait.

Required evidence: execute the exact published source for normal completion,
error after acceptance, abnormal close during upload, service cancellation and
close without confirmed completion; use fake timers and a real Node subprocess
where needed to prove timer cleanup/exit status. Confirm no binary sends after
the terminal boundary and no duplicate terminal reporting. Keep normal sample
bytes and existing final printing unchanged; run docs checks and inspect copied
code at the routine widths.

Overlap: #230 introduced this shorter WAV example; its closed acceptance asks
for a runnable happy path but does not cover terminal cleanup/CLI exit outcome.
#208's browser helper already handles close-before-completion and is a
reference for behaviour, not the failing module. #284 concerns playground
microphone flush cleanup and owns different code/resources. #297 concerns
playground result/export wording; this candidate owns CLI execution failure.

## Considered and rejected

- Homepage example prominence: already #304; no new issue.
- Saved-recording discovery or result actions: already #301–#303.
- General available-versus-planned offering rewrite: source already separates
  the free playground, planned target-speaker feature and closed API access.
  #71 owns commercial activation; no new purchase/upgrade proposal.
- Broader docs hierarchy/task-first rewrite, new code copying, or executable
  helper scaffolding: completed #180/#208/#209/#230; only the specific new
  input-boundary and terminal-cleanup failures above remain justified.
- SDKs, async batch jobs, reconnect productisation and hosted status:
  open #26/#25/#81/#36 already own these; no speculative feature tickets.
- A Quickstart next-step bullet recommends `ts_asr` without repeating the
  current HEAT4 restriction (`content/quickstart.ts:65`). The linked Streaming
  section explicitly says dicon only. Tightening this bullet may be worthwhile
  during adjacent docs work, but it is weaker than the three candidates and
  does not justify another issue here.
- Runnable shell placeholders such as `<your stream URL>` require substitution;
  conventional placeholder notation alone is not enough to establish a useful
  new defect. No ticket proposed.
- Accuracy expectations page or public model benchmark claims: owner declined
  the page in the 2026-09-25 decision; #280 owns unwaived model quality gates.
  No rebrand, corpus, claim or launch-bar change proposed.

## Evidence limits and reproduction

The two transport probes extracted the exported source string by evaluating
the source module after replacing `export const NAME =` with
`globalThis.source =`, then executed that exact string with `node:vm`.
They used fixed synthetic WAV/PCM, fixture credentials and fake WebSocket/timer
methods; no network, model import, account, key store or cloud action occurred.
The orchestrator owns fresh rendered confirmation and final GitHub dedupe.
Issue snapshots are local evidence of queue contents, not this lane's fresh
GitHub verification.
