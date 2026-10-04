# Recordings, history and download audit — 2026-10-04

Read-only product audit of control `9651bf7` and play `bab5dad`. No product edits, commits, GitHub writes, production calls, secret reads or cloud operations. The SpeechRelay UI skill and Transcript principles govern this review. Read both repository AGENTS files, relevant decisions, and the completed recording tickets. Browser evidence belongs to the orchestrator; findings below distinguish source/hook proof from browser or live proof.

## R1: Failed download navigates away from the recording UI

Suggested priority: P2. Owner-free; do not change the settled direct-to-Blob audio delivery architecture.

Evidence: `speechrelay-control/src/app/dashboard/history-panel.tsx:266` and `:272` render ordinary transcript/audio anchors. `src/app/dashboard/sessions/[sessionId]/session-detail.tsx:179`, `:183` and `:190` do the same for text, JSONL and WAV. `src/app/api/sessions/[sessionId]/download/route.ts:16` returns JSON 401 on expired sign-in; missing/expired/deleted sessions return JSON 404; unavailable audio signing returns JSON 503. Those responses have no attachment disposition and replace the current document when the anchor is followed. The player error's fallback download link takes the same path. Successful transcript downloads have attachment headers; successful audio uses a 303 SAS redirect. Thus successful-download proof does not exercise this failure.

Reproduction for root's browser fixture: render a history/detail page with a stored session, return JSON 401/404/503 from a clicked download endpoint, activate the link with keyboard or pointer, and record the resulting API URL and raw JSON document. No production deletion is needed. Reproduce text, JSONL and WAV; cover the player fallback.

Outcome: a failed export should leave the session/history context and show what happened plus recovery. Expired sign-in should offer sign-in with a return to the recording/history surface. Missing content should say it is no longer available; a temporary audio outage should allow a fresh attempt. Do not announce a download as completed merely because it was initiated.

Owned paths: the two page components, a reusable download interaction/helper under the existing dashboard structure, download route only as required for an authenticated signing handshake, player fallback, focused existing test files. Vendored design stays untouched.

Acceptance/tests: in-page 401/404/503 and rejected/stalled requests; documented bound; duplicate activation does not cause overlapping attempts; keyboard focus and alert/status semantics; successful text/JSONL attachment names and content unchanged; successful audio stays a short-lived URL scoped to one blob, never proxied through Vercel. Inspect 375/768/1440px. Any added route/signing handshake needs the owning security review. Fixture proof does not prove Azure delivery.

Deduplication: closed #108 covers history/delete/sync/retention and the former inline transcript load; #267 covers successful download and player SAS refresh. Neither final report checks a failed export replacing the page. #291 bounds history/delete requests, not exports; #292 handles deleted rows reappearing, not a valid loaded row becoming unavailable before download.

## R2: Successful continuation retry leaves the old error visible

Suggested priority: P3. Owner-free. Can be included in #291's history recovery implementation, provided acceptance and proof are explicitly added rather than implying its transport-bound requirement already covers this defect.

Evidence: `history-panel.tsx:135–138` sets `loadFailed` and `authenticationRequired` on failed continuation. Success at `:140–143` appends rows and updates sync/cursor but clears neither flag. `showSync` requires `!loadFailed`. A successful retry therefore continues to report “Could not refresh session history. Showing the last loaded list.” even while displaying the newly fetched older rows, and hides any new partial-sync notice. A previously expired sign-in notice also remains after a successful continuation response.

Measured fixture: [repros/history-retry.test.tsx](repros/history-retry.test.tsx) invokes the actual HistoryPanel event handlers and rerenders with mocked React hooks. Start with one row and a continuation cursor; the first Load older sessions response is 503; the retry returns an older row and complete sync. Two DeleteSession rows are present, and the old failure remains. The expected recovery assertion fails. [Receipt](repros/history-retry.log): one test, one intended assertion failure. No product code changed.

Command, from speechrelay-control:

```bash
./node_modules/.bin/vitest run --config ../docs/planning/2026-10-04/playground-audit/repros/vitest.config.mjs
```

Owned paths: `history-panel.tsx`, existing component interaction tests. Smallest fix: clear failed/authentication state after a confirmed successful continuation while preserving earlier rows/cursor semantics.

Acceptance/tests: 503 then successful continuation removes the old alert without discarding earlier rows; 401 then confirmed authenticated success removes sign-in guidance; a success with partial sync shows the correct new notice; failure still keeps existing rows and same retry cursor. Add keyboard/browser proof at the three required widths. This harness proves handler state, not rendered focus or live integration.

## Reviewed behavior that should not become a new ticket

- Stored turns, order, speaker names, unknown speaker, overlap grouping and the text export use the same control helper. Control's grouping thresholds match play's. The worker TurnLog builds stored turns with the same partial/final rule. No new transcript fidelity defect was demonstrated.
- Finals-only legacy sessions deliberately have no per-turn timestamps/play buttons. This is #267/#268's measured legacy limitation; assigning every speaker 0:00 would mislead.
- Lane playback starts at that speaker's first turn within the overlap stretch. Combining the speaker's interleaved words is the settled #252/#270 design, not lost-turn evidence.
- The 0.3-second playback lead is explicitly accepted in the 2026-09-30 decision and #272. Changing worker word times or removing the lead requires contrary evidence.
- SAS refresh before unbuffered playback/seek after 50 seconds is intentional and has prior live proof. Audio must keep its direct Blob path.
- Check again replaces the currently displayed page set with a fresh first page; the code deliberately prevents racing a continuation with that replacement.
- Play's result screen already links directly to session history when recording was on. The separate dashboard link is for account/usage. Root should evaluate any additional navigation defect in rendered evidence rather than infer absent history navigation.
- Old decisions proposed history on both surfaces, but the later 2026-09-28 recording scope and #267 implementation use playground result → dashboard Sessions. A new playground-local history feature is not justified by this audit.

## Open evidence gaps and observation

Cold PlayFrom with preload=none still needs root's browser probe. The code sets currentTime before calling play; HTML media may retain that initial seek, so source inspection alone does not establish a defect. #272's recorded local test used a fully buffered WAV and its live test exercised already loaded playback/expired SAS. Do not file a cold-seek issue unless the observed start differs from the target.

No new lesson or skill change proposed. No screen reader, real-account, Azure or production proof was run in this lane.
