## Outcome

Developers can execute the displayed helper against a transport fixture and understand exactly what credentials and PCM input it requires.

## Evidence and reconciliation

Audit date: 2026-09-22. Repository baseline: `workspace 813f522; core eb29c64; docs 619fb8a`.

Docs `619fb8a src/lib/content/quickstart.ts` has undefined url, no input invocation and ignores final message.text; a gap marker is pushed into committed words. Diagnostic: partial hello/open wor then final hello world leaves only hello. Core `eb29c64 docs/API.md`, wire schema and contracts supply the existing protocol. Follow-up to #180; preserve that issue’s review history.

## Scope and owned paths

Owner: `cross-repo`. Core `docs/API.md` only to clarify existing final fields if necessary; docs `src/lib/content/quickstart.ts`, one example source module and focused executable-example tests. No core service code, protocol schema changes, SDK, microphone implementation or dependencies.

No model, inference, GPU, serving architecture, Azure arrangement, deployment, storage/access activation, or legal publication work. Do not claim another session's paths or broaden its active issue.

## Implementation specification

- Keep a single source for the displayed browser JavaScript helper and its executable test. Title it “Browser streaming helper”, not a complete capture application.
- Chosen caller contract: create helper with {url, token, onTranscript, onError, onComplete}; expose ready (Promise), sendAudio(Int16Array), finish(), dispose(). onTranscript receives {speaker, text, final, incomplete}; these are helper output fields, not new wire fields. onError receives a safe message/code without credentials. The caller example awaits ready, sends its supplied PCM chunk(s), then calls finish; identify PCM as required caller input, never an undeclared global. Show explicit illustrative URL/token parameters, not real credentials.
- Browser subprotocol is dicon.v1 plus bearer.<token> when supplied; optional credential support is a protocol fact, not a promise anonymous public access works. Do not log token or put it in a URL.
- On socket open send session.create with protocol_version 1.0, mode mt_asr and expected_num_speakers 2; on session.accepted send stream.start and resolve ready. Reject sending before ready or after finish/dispose; finish is idempotent and refuses before ready. Serialize samples with explicit little-endian DataView writes. Input is 16kHz mono signed 16-bit PCM; no audio capture or conversion is claimed.
- Keep committed words, open word and incomplete marker separate per speaker. Prefix mismatch marks incomplete and waits for final without appending a fake word. Final replaces text with authoritative message.text and clears gap/open text.
- Forward error events and close-before-completion to onError; normal terminal event calls onComplete once; dispose detaches handlers and closes. No automatic retries. A 15-second acceptance deadline rejects ready, reports one error and disposes; clear its timer on acceptance/dispose. Errors before readiness reject ready; terminal callbacks fire at most once. This is example behaviour, not new wire semantics.
- Before using text/speaker final fields in public docs, cite their existing wire schema and add missing explicit field documentation to core API.md first. This is documentation of implemented facts only. Then update docs and tests; no contract repin unless actual fixture bytes change (not expected).
- Keep access-unavailable notice and playground/waitlist links above helper. State “You supply the audio capture and PCM chunks; this helper handles the stream.”

### Single-source example and precise caller semantics

Create `speechrelay-docs/src/lib/examples/quickstart-client.ts` exporting `QUICKSTART_CLIENT_SOURCE` as a plain JavaScript source string (no runtime network call). quickstart.ts uses that exact export for its code block. `tests/quickstart-client.test.ts` evaluates that exact string using node:vm with a fake WebSocket and injected timers; do not keep a second executable implementation in tests. The string declares `createSpeechRelayStream`; show caller code as a declared async function whose url, token and PCM chunks are parameters, so no hidden global supplies input.

`ready` resolves after stream.start has been sent following acceptance, and rejects on pre-acceptance failure/dispose. `sendAudio` synchronously throws Error before ready or after finish/dispose and TypeError for non-Int16Array input; empty chunks are a no-op. `finish` synchronously throws before ready, sends stream.end once after readiness, and is a no-op on repeated finish. dispose is idempotent. The helper is for normal browser globals, not a capture library.

For each speaker retain committed:string[], open:string, incomplete:boolean and finalText:string|null. Normal partials compare stable_prefix_words to committed.length, append appended and replace open_word. On first mismatch retain existing text, mark incomplete, and ignore subsequent partial deltas for that speaker until final. Final replaces text from message.text and clears open/incomplete; emit {speaker,text,final:true,incomplete:false}. Do not invent chronological turn reconstruction. Error and complete callbacks are mutually terminal and fire once, after already-received transcript callbacks; neither fabricates a final transcript. Preserve received output in the caller on failure.

Review every outgoing/event field against core API.md and current implemented schema before editing. Core documentation clarification is the producer change; docs helper follows it. Prove no wire change with a diff limited to core docs (no service/schema/fixture changes). If actual protocol evidence contradicts the above, stop that portion and record a bounded discrepancy rather than implement a guessed wire change.

## Acceptance criteria

- Actual displayed code parses and executes without unresolved setup identifiers when called with documented parameters.
- Fake WebSocket tests prove protocol list, no audio before accepted, stream.end, disposal, error and exactly-once completion.
- Final hello world replaces hello; missed partial cannot poison future committed count; final clears gap/open text.
- Code copy is byte-faithful; long code scrolls within its block at all widths. No page load network call or API activation.

## Design and visual evidence

Read `speechrelay-www/src/design/DESIGN_PRINCIPLES.md` (or its byte-identical vendored copy). Use repository frontend-design guidance; once the scoped SpeechRelay UI skill exists, use its flow/content/adaptation/critique references as appropriate. Preserve Transcript identity, tokens, existing components, and reduced-motion behaviour. No consumer edits to `src/design/`. Any necessary shared change must be separately specified in www, committed there first, then re-pinned once in consumers after producer work finishes.

Attach and personally inspect screenshots at 375, 768, and 1440px for the states listed below. Record keyboard order, visible focus, relevant Escape/confirmation behaviour, no page overflow, and reduced motion when animated. Label each artifact local, fixture, or live. Static markup does not prove keyboard behaviour.

## Verification

Workspace checks: `/home3/adnan/conda-envs/dicon-cpu/bin/python -m pytest tests -q` and `PATH=/home3/adnan/conda-envs/dicon-cpu/bin:$PATH python scripts/workspace_doctor.py --probe-github`. Run affected repositories’ existing checks if applicable; do not create check receipts for dirty trees.

In docs run pnpm format:check, lint, typecheck, test, build, text-hygiene, check-bundle and doctor. Execute displayed source with node:vm/fake WebSocket rather than regex assertions. If core API.md changes run in core with dicon-cpu Python on PATH: `python scripts/check_text_hygiene.py --base HEAD~1` and `python -m pytest tests/test_session_doctor.py tests/test_check_text_hygiene.py -q`; no model tests. Screenshots and copy/keyboard review on /quickstart at all widths.

Local/fake-store/browser-fixture proof does not discharge real OAuth, live credentials, worker integration, or storage gates. No new production account, form submission, or destructive live check without its existing authorization.

## Dependencies and execution guidance

No hard dependency or owner input. Recheck shared-path ownership before claiming.

Medium; protocol-capable implementer, core documentation review followed by docs reviewer and credential-handling security review.

Priority `P2` uses the existing queue meanings (P0 ship-blocker, P1 needed for launch, P2 needed to scale, P3 later). This issue does not silently amend #93's owner-approved release bar.

## Completion evidence

Attach final SHA, exact owned-path diff, actual command results, acceptance-by-acceptance reviewer findings, behavioural regression evidence, screenshots where required, and deployed versus local status. State unknowns explicitly. Recheck current issue comments and `git log -- <owned paths>` before editing and before completion. Keep live task status in this central issue; preserve linked issues' historical evidence and gates.
