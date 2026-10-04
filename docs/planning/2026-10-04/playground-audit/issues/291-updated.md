Audit finding from 2026-10-04 at [speechrelay-control `9651bf7`](https://github.com/adnan-azmat/speechrelay-control/tree/9651bf7c7128d426165c7fe7d9a6b091d67cf716). Owner-free implementation; no activation, spending, legal or brand decision is required. Existing operating-model and CI-billing holds remain separate. Priority uses the existing queue taxonomy and does not amend the settled release decision.

**Priority:** P2; needed for reliable account interaction at service/network degradation. **Dependency:** none; owner-free.

**Evidence:** control src/app/dashboard/requests.ts:22–53 awaits fetch and response.json without signal or deadline; :103–117 similarly awaits DELETE without a signal or deadline. HistoryPanel at history-panel.tsx:92–120 waits to clear loading/checking; loadMore :124–143 waits to clear loadingMore. DeleteSession delete-session.tsx:48–69 only leaves deleting after its promise returns. The settings helper in requests.ts:138 onward already handles an ignored abort and response-body timeout, showing the existing recovery convention. The server's bounded sync work cannot bound browser transport/body delivery.

**Exact trigger/impact:** a fetch never resolves, or history gets response headers but its JSON body stalls. Initial history stays Loading with no Check again action. Refresh/continuation disables refresh or Load older sessions indefinitely. A stalled DELETE leaves Deleting permanently and disables Cancel; the operation may already have committed, so a timeout must be described as unknown, never still stored.

**Reproduction:** inject fetchImpl=()=>new Promise(()=>{}) into loadHistory and deleteStoredSession; track whether the result settles after a documented client bound with fake timers. For body stall return {ok:true,status:200,json:()=>new Promise(()=>{})} for loadHistory. Browser fixture hold /api/sessions or the DELETE response unresolved; verify a bounded visible outcome, retained rows and read-only reconciliation. Never perform a destructive production delete for this test.

**Existing guard:** dashboard-requests.test.tsx covers rejected promises, status mappings and duplicate-delete exclusion. Its bounded-request tests cover settings helpers only. Related closed #108/#109/#206/#267; their server budgets and uncertain-failure mapping do not discharge this transport-hang path.

**Smallest fix:** requests.ts plus HistoryPanel/DeleteSession lifetime/recovery wiring; reuse existing deadline semantics without forcing JSON on a 204 DELETE. Keep preserved rows and explicitly uncertain deletion; stop writes after unmount and ignore late results. No server migration or cloud change is needed.

**Acceptance:** fetch and history-body stalls settle within a documented bound even when abort is ignored; one mutation per click sequence; stalled DELETE never announces failure/success; stale rows stay visible with honest feedback and a read-only way to check; no blind automatic duplicate DELETE; interrupted/unmounted requests do not update active UI. Inspect loading, failed and uncertain states at 375/768/1440px, activate them by keyboard and verify controls retain visible focus and notices are announced.

## Independent verification and next action

Root reproduced never-settling history and deletion helper promises after 60 seconds; the existing 29 helper tests pass and the new deadline case fails. A local browser fixture also remains Loading history after 60 virtual seconds. See repros/control-deadlines.patch and browser-results.json.

[Durable audit and reproduction record](https://github.com/adnan-azmat/speechrelay-workspace/blob/main/docs/planning/2026-10-04/production-audit/UI.md). The owning repository AGENTS.md, existing design principles and decisions apply. Read the linked reproduction, state the acceptance criteria and owned paths, reproduce locally, then implement the smallest complete fix and run the repository checks. Auth, usage or deletion changes require the owning security review. UI fixes require inspected 375/768/1440px screenshots and keyboard/focus evidence. Live integration is separate from fixture proof and follows existing live-checks and deployment authorization.

Status: ready. No semantic dependency on another issue. Coordinate shared-file changes sequentially; prefer the lifetime-allowance fix before account-deletion budget work.


## Additional recovery defect — verified in the second UI audit, 2026-10-04

A successful retry of Load older sessions does not clear loadFailed or authenticationRequired (history-panel.tsx:135–143). After 503 then a successful continuation, the actual component shows both newly loaded rows and the stale alert “Could not refresh session history. Showing the last loaded list.” New sync guidance remains hidden. The root independently reran the actual HistoryPanel hook fixture: two rows loaded and one intended stale-alert assertion failed. This is a local component-state proof, not live account or rendered-focus proof.

Extend this ticket's recovery acceptance: 503 → successful continuation clears the old alert and keeps previous rows; 401 → authenticated success clears expired-sign-in guidance; a successful partial-sync response exposes its correct new notice; failure preserves rows and the same retry cursor. Run the history-retry fixture and add focused component/browser evidence during implementation. This defect belongs to this existing history recovery scope and is not a separate duplicate ticket.

[Executable reproduction and receipt](https://github.com/adnan-azmat/speechrelay-workspace/tree/main/docs/planning/2026-10-04/playground-audit/repros). No owner decision or new dependency.
