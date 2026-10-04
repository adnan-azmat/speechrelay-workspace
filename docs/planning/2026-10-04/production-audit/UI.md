# UI and interaction source audit — 2026-10-04

This is a read-only source audit. No product files, production forms, browser sessions, sockets, cloud resources or credentials were touched. The root orchestrator owns browser reproduction and final issue priority. The findings below are independently actionable engineering work and require no owner decision. They do not change the settled launch bar or activate API access, billing, storage or new hosting.

## Sources and boundaries

Audited revisions:

| Repository | SHA |
| --- | --- |
| speechrelay-play | bab5dad387f0fd041c7cc7d872b9153007449072 |
| speechrelay-control | 9651bf7c7128d426165c7fe7d9a6b091d67cf716 |
| speechrelay-www | bf8541a6dce18a52dc27c8d5774237c9c5348862 |
| speechrelay-docs | e581f2aa1ff17c49a02eee7274e53d9bae21f730 |
| speechrelay-status | 904dfffa5580fe58849b6711f9024a52bc489452 |

Read all five owning AGENTS.md files, workspace STANDING.md, the UI skill and its failure-state, copy-clarity and responsive-adaptation references, supplier DESIGN_PRINCIPLES.md, and relevant DECISIONS entries on Transcript, delegated routine UI acceptance and published storage/legal state. The status scaffold is intentionally undeployed and no monitoring work is proposed.

Source coverage concentrated on playground startup/cancel/finish/export, transcript rendering and microphone teardown; dashboard history, delete, retention, erasure and account deletion; stored audio controls; shared navigation; docs code copying and executable quickstart; and waitlist submission. Read the existing playground lifecycle and terminal-state tests, leave-prompt and fixture browser journeys, control request/settings/history/session tests, and www waitlist tests. This does not establish rendered responsive layout, browser-native audio behavior, live OAuth, production ownership or worker integration. Those remain orchestrator evidence lanes. This lane subsequently measured UI-4 with a deterministic no-network hook fixture on the audited SHA; its receipt is below. The other findings retain code-path evidence unless the root attaches its independent runtime reproduction.

Open issue bodies from /tmp/speechrelay-deep-audit-open.json and 200 latest closed issue titles were checked. No open duplicate was found. Related closed tickets are named below so the root can inspect their full final acceptance before filing. Queue definitions were read from GitHub: P0 ship-blocker, P1 needed for launch, P2 needed to scale, P3 later. Suggested priorities use those meanings, not a generic severity score; root should apply the existing release interpretation.

## UI-1 — Exporting a streaming snapshot disables protection for later uncopied words

**Suggested issue:** Playground: restore the unsaved warning when text changes after an export.

**Priority:** P2. Actual output can be lost during an ordinary supported interaction. This is an owner-free correction to existing export behavior, not an additional launch gate. **Dependency:** none.

**Evidence:** play SHA above, src/app/playground.tsx:462 uses a session-wide exported Boolean. Copy at :1018–1019 and download at :1043–1051 mark it true; partial/final handlers at :495–525 never invalidate it. Reset at :951 is the only route setting it false. The UI explicitly offers Copy/Download transcript so far while recording. This proves the warning tracks whether any earlier snapshot was exported, rather than whether the current text was exported. A clipboard promise resolving after more words arrive, or after reset, creates the same stale acknowledgement problem.

**Exact trigger/impact:** recording Off; receive words; copy or download while streaming; receive further words or final corrections; leave/reload. The later text exists only in this tab, but beforeunload is absent and the unsaved notice is suppressed. The export contains only the earlier snapshot.

**Reproduction:** extend tests/playground-lifecycle.test.tsx inside the unsaved-transcript-guard describe. Start session, accept it, send final speaker_0 text first words, click COPY_TRANSCRIPT_SO_FAR, assert runLeaveGuard() is undefined, then send final speaker_1 text later uncopied words. Expect runLeaveGuard() to return a cleanup function. Current source cannot satisfy the last assertion. Browser equivalent uses e2e/fixtures.ts openPlayground, seedTranscript, trackLeaveGuard; download while streaming, drive a new speaker event, and inspect __leaveGuardRegistered or dismiss a reload beforeunload dialog. All tokens and worker events must remain fixtures.

**Existing guard:** lifecycle test goes away once the transcript has been copied only checks an unchanged snapshot. e2e/leave-prompt.spec.ts exports after finish; it does not cover subsequent output. Related closed issue #187, plus #201 and #267 for end-state expectations.

**Smallest fix:** playground.tsx export acknowledgement tied to a captured serialization/revision and generation, including asynchronous clipboard completion. Preserve the supported streaming export actions and recorded-session exception.

**Acceptance:** new text, open-word revision, final correction or new export note after an early export makes the current unrecorded output dirty; copying the current snapshot clears it; failed clipboard export does not clear it; a delayed copy result cannot acknowledge newer output or a new session; recorded sessions retain existing no-only-copy semantics. Extend fast lifecycle coverage and the actual browser leave-prompt journey. Inspect 375/768/1440px results and use keyboard to export, finish and follow a header link; focus and truthful result notices remain usable.

## UI-2 — Finish timeout leaves microphone capture running when the worklet never acknowledges flush

**Suggested issue:** Playground: release microphone and audio graph when Finish times out before a flush acknowledgement.

**Priority:** P1 recommended because the session's visible terminal state can retain microphone capture. This recommendation does not amend the two-item release bar. **Dependency:** none; owner-free.

**Evidence:** play src/app/playground.tsx:906–934. With a real worklet port, Finish only posts flush at :918; cleanup occurs in the worklet acknowledgement at :716–722. At the 30-second timeout :924–934, only socket.dispose(), phase and message change. cleanupAudio()/cancelStartup() are absent, so tracks, context, source/worklet graph and elapsed/level timers remain. The source's fallback branch without postMessage does clean up immediately; this is why the existing terminal-state fixture misses the case.

**Exact trigger/impact:** an accepted session has a worklet whose processor/port no longer responds, then Finish is pressed. After the wait ends the UI says completion could not be confirmed, but the microphone track remains live and the graph continues processing until reset, unmount or tab close. This is a client resource/privacy-state inconsistency; no claim is made that it occurs on healthy hardware.

**Focused fixture repro:** in tests/playground-lifecycle.test.tsx, use fake timers; replace getUserMedia with a stream exposing stop=vi.fn(); replace AudioWorkletNode with a class whose port has postMessage=vi.fn() and never sends onmessage; start and accept; rerender, press Finish; advance 30_000; assert phase is unconfirmed and stop was called. The latter should fail currently. Also inspect context.close and timer count. Root received the exact extension recipe in a collaboration message.

**Existing guard:** tests/playground-terminal-state.test.tsx:217–229 only checks the unconfirmed phase, using port={onmessage:null} with no postMessage. Existing lifecycle startup cancellation tests do assert track cleanup, but not this terminal path. Related closed #201 and #203; this is a residual path rather than reopening their broad scopes.

**Smallest fix:** terminal timeout in playground.tsx should perform the established cleanup/invalidation while retaining transcript and the unconfirmed outcome. Ensure a late worklet message or completion cannot resume or replace the terminal outcome.

**Acceptance:** missing flush acknowledgement terminates socket, tracks, context, graph callbacks and capture timers by the existing finish bound; normal flush still sends the audio tail before stream.end; late acknowledgement, partial, completion and close events cannot alter the displayed terminal result; retained text remains exportable and reset starts a clean session. Browser fixture validates the track readyState and capture indicator, not only page text. Inspect terminal results at 375/768/1440px and keyboard focus on the result and export/restart actions.

## UI-3 — History and session deletion have no client deadline or cancellation

**Suggested issue:** Control: bound stalled history and session-delete requests with honest recovery states.

**Priority:** P2; needed for reliable account interaction at service/network degradation. **Dependency:** none; owner-free.

**Evidence:** control src/app/dashboard/requests.ts:22–53 awaits fetch and response.json without signal or deadline; :103–117 similarly awaits DELETE without a signal or deadline. HistoryPanel at history-panel.tsx:92–120 waits to clear loading/checking; loadMore :124–143 waits to clear loadingMore. DeleteSession delete-session.tsx:48–69 only leaves deleting after its promise returns. The settings helper in requests.ts:138 onward already handles an ignored abort and response-body timeout, showing the existing recovery convention. The server's bounded sync work cannot bound browser transport/body delivery.

**Exact trigger/impact:** a fetch never resolves, or history gets response headers but its JSON body stalls. Initial history stays Loading with no Check again action. Refresh/continuation disables refresh or Load older sessions indefinitely. A stalled DELETE leaves Deleting permanently and disables Cancel; the operation may already have committed, so a timeout must be described as unknown, never still stored.

**Reproduction:** inject fetchImpl=()=>new Promise(()=>{}) into loadHistory and deleteStoredSession; track whether the result settles after a documented client bound with fake timers. For body stall return {ok:true,status:200,json:()=>new Promise(()=>{})} for loadHistory. Browser fixture hold /api/sessions or the DELETE response unresolved; verify a bounded visible outcome, retained rows and read-only reconciliation. Never perform a destructive production delete for this test.

**Existing guard:** dashboard-requests.test.tsx covers rejected promises, status mappings and duplicate-delete exclusion. Its bounded-request tests cover settings helpers only. Related closed #108/#109/#206/#267; their server budgets and uncertain-failure mapping do not discharge this transport-hang path.

**Smallest fix:** requests.ts plus HistoryPanel/DeleteSession lifetime/recovery wiring; reuse existing deadline semantics without forcing JSON on a 204 DELETE. Keep preserved rows and explicitly uncertain deletion; stop writes after unmount and ignore late results. No server migration or cloud change is needed.

**Acceptance:** fetch and history-body stalls settle within a documented bound even when abort is ignored; one mutation per click sequence; stalled DELETE never announces failure/success; stale rows stay visible with honest feedback and a read-only way to check; no blind automatic duplicate DELETE; interrupted/unmounted requests do not update active UI. Inspect loading, failed and uncertain states at 375/768/1440px, activate them by keyboard and verify controls retain visible focus and notices are announced.

## UI-4 — A delayed history refresh can restore a row after its successful deletion

**Suggested issue:** Control: keep deleted sessions out of in-flight history results.

**Priority:** P2; stale deleted content contradicts the confirmed mutation and exposes dead actions. **Dependency:** none; owner-free. This is a UI consistency defect, not restoration of server data.

**Evidence:** control history-panel.tsx:85 blindly replaces sessions with a response; :140 appends continuation rows. removed() at :148–158 filters only the current list. Existing delete controls remain usable while Check again is pending, and a history read can capture a row before its DELETE commits. There is no deletion tombstone or request generation check against that local outcome.

**Exact trigger/impact:** begin Check again with a fixture snapshot containing session A and delay its delivery; delete A and confirm success; A disappears and Session deleted is announced; release the earlier GET. apply() restores A. Its transcript/audio/detail actions now lead to missing-session errors, and the list contradicts the successful deletion. The continuation path has the same missing exclusion.

**Reproduction:** render HistoryPanel with initial A and complete sync; hold loadHistory result from Check again; invoke the visible DeleteSession onDeleted('deleted') callback or drive a successful fixture DELETE; verify A gone; release the delayed response containing A; expect A to remain absent. The source currently replaces the list with A. A browser should use controlled routes and no live mutation.

**Existing guard:** history-continuation.test.ts server tombstone tests prevent deleted storage from resyncing into the database. They do not test a previously returned client snapshot. dashboard-requests.test.tsx mostly renders static markup; no in-flight refresh/deletion interleaving was found. Related closed #267 and #269; inspect final comments before filing.

**Smallest fix:** HistoryPanel should retain the locally confirmed deleted IDs or invalidate/reconcile snapshots across deletion. Apply the same rule to initial refresh and continuation, preserve focus and notice. Do not hide unrelated rows or replace server ownership checks.

**Acceptance:** refresh/continuation resolving before or after deletion cannot revive a confirmed deleted row; unrelated rows/cursors remain correct; rejected/uncertain deletion does not create a confirmed-deletion exclusion; concurrent deletions and already-gone outcomes work; refresh failure preserves usable undeleted rows. Check 375/768/1440px, keyboard delete confirmation/cancel and heading focus after row removal.

## UI-5 — Waitlist submission can remain pending forever on a stalled response

**Suggested issue:** Marketing: bound waitlist submission and preserve input after an unconfirmed response.

**Priority:** P3 under the queue's launch/scale meanings: the paid API stays closed, but its already-published waitlist is usable now and this task is not owner-blocked. **Dependency:** none; owner-free.

**Evidence:** www src/lib/waitlist.ts:26–47 awaits a POST without signal/deadline; error-body parsing also has no deadline. src/app/waitlist/waitlist-form.tsx:25–30 sets pending true and clears it only when the helper returns. A stalled transport or error body therefore permanently disables Join. No cancel/unmount handling or synchronous submission guard exists. API availability remains unchanged by fixing this already-authorized form.

**Exact trigger/impact:** fill valid name/email, submit, keep the fixture response unresolved. The button stays pending and cannot be used again without reload; a reload loses entered values. A dropped response may follow successful insertion, so recovery must not claim the signup failed.

**Reproduction:** submitWaitlist(values,()=>new Promise(()=>{})) with fake timers; expect bounded unknown-result feedback and retained form inputs. Repeat with a non-OK response whose json never resolves. Use controlled browser routes, never post synthetic signups to production.

**Existing guard:** tests/waitlist.test.tsx covers validation, explicit rejection, status/Retry-After and fetch rejection, but not a pending fetch/body or overlapping submissions. Related closed #155; no open duplicate found.

**Smallest fix:** lib/waitlist.ts and waitlist-form.tsx deadline/lifetime/single-flight behavior and precise unknown-result messaging; preserve the existing field values and server deduplication contract. Do not change waitlist promises or paid access.

**Acceptance:** fetch and error-body stalls settle within a documented bound; input values persist; a duplicate event cannot issue overlapping POSTs; old results cannot replace newer form feedback; successful and explicit-refusal paths still work; timeout/lost response is never asserted as a failed signup. Inspect 375/768/1440px and keyboard submission/error recovery; ensure invalid field feedback remains identifiable and pending/terminal messages are accessible.

## Findings deliberately not promoted

The playground speaker key excludes unknown at playground.tsx:1002, while unknown turns and exports still render with an explicit name. This is a minor legend inconsistency, not evidence of lost speech, and is lower-value than the defects above. Stored-audio refresh/play-intent races and first-seek browser behavior need a browser-specific reproduction before they become issues. Static docs navigation/copy and shared disclosure code produced no independently confirmed source defect in this lane. The executable quickstart was read but protocol parity belongs to the protocol audit. No brand change, legal rewrite, new search, status backend, billing feature or production activation is proposed.


## UI-4 deterministic reproduction receipt

Measured 2026-10-04 in detached worktree `/tmp/sr-audit-ui-history`, control SHA `9651bf7c7128d426165c7fe7d9a6b091d67cf716`. Main product checkout was untouched. Ephemeral test `tests/audit-history-race.test.tsx` reused the state/effect rerender harness from `tests/settings-recovery.test.ts` and added a stable `useCallback` fixture with dependency tracking. It rendered the actual `HistoryPanel`, held its actual `loadHistory` fetch response, and called the actual `onDeleted("deleted")` callback that HistoryPanel supplied to its `DeleteSession` child. Thus it proves parent state ordering at the confirmed-deletion boundary; it does not assert that a live/server DELETE occurred or prove browser focus/layout. No network or real database was used.

Command from the detached worktree:

```sh
PATH=/home3/adnan/.local/bin:$PATH pnpm exec vitest run tests/audit-history-race.test.tsx
```

Measured stdout and assertion, exit 1:

```text
RUN  v4.1.11 /tmp/sr-audit-ui-history
AUDIT after confirmed deletion: visible session rows = 0
AUDIT after delayed earlier GET: visible session rows = 1

FAIL tests/audit-history-race.test.tsx
  audit: a delayed read must not restore a confirmed deleted row
AssertionError: expected 1 to be +0
Expected: 0
Received: 1

Test Files  1 failed (1)
Tests       1 failed (1)
Duration    387ms (transform 150ms, setup 0ms, import 210ms,
                    tests 36ms, environment 0ms)
```

The failing assertion is the intended acceptance rule: after the delayed earlier GET, the confirmed deleted row should still be absent. Intermediate assertions passed: initial row count 1; Check again called only `/api/sessions`; onDeleted removed the row and rendered "Session deleted."; releasing the retained snapshot then restored one row. Root can independently run the same ephemeral test or reproduce the ordering in its browser fixture.
