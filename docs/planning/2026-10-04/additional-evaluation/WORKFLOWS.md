# Additional product workflow evaluation

Read-only source review of play `bab5dad` and control `9651bf7`, 2026-10-04.
No product change, deployment, account action, issue mutation or live capture was performed.
All candidates below are **source-only**, awaiting orchestrator reproduction and final deduplication.
Reviewed owning AGENTS, Transcript principles, UI skill (failure states/copy clarity), standing/handoff/lessons, relevant recorded storage/allowance decisions, the existing audits, and open/closed issue snapshots supplied by the orchestrator.

## 1. End an active capture truthfully when its microphone source ends

Suggested P2, play. Current capture installs only a worklet message handler (`src/app/playground.tsx:690–745`). It never listens for the microphone track's `ended` event, nor checks track state after acquisition. `session.accepted` changes the phase to streaming (`:470–480`); the level timer can later announce no sound (`:288–298`) but does not terminate the irrecoverable source. An unplugged input or revoked permission therefore leaves the page in a live Listening/no-sound session until the person finishes or the service eventually ends it. Muting and quiet speech are different: their track may resume; an ended track cannot.

Desired: notice source-ended explicitly, stop sending/capturing, preserve speech already received, and finish or terminate through the existing bounded terminal path with truthful outcome and a fresh user gesture for a new input. No automatic grant, device restart or resumption promise. Prevent late callbacks from affecting a new generation; ordinary application cleanup must not become a spurious device-failure message.

Reproduction plan: actual Playground under existing e2e socket/audio fixtures; accept a session and emit words; dispatch a faithful source `ended` event on the acquired audio track and mark it ended; inspect phase, remaining socket/audio resources and kept transcript. Calling `track.stop()` alone does **not** dispatch `ended`, so that is insufficient as the source-loss reproduction. Separate unplug/revoke hardware proof is unmeasured. Repeat before session acceptance, during capture, while Finish is pending, after cleanup, and for stale-generation callbacks. Quiet and temporary mute stay usable. Inspect alert/focus behavior at the required widths.

Overlap: #88 covered stop/unmount/generation cleanup; #203 bounded startup; #164 added level feedback and acquisition errors; #188 added timer/strip. None specifies recovery from a source that ends after successful acquisition. #284 is missing Finish flush acknowledgement, not source loss; coordinate shared paths without duplicating its timeout fix. #297 owns final/completeness wording and exports, which this recovery should reuse.

## 2. Distinguish historical grant quota from usable playground allowance on Usage

Suggested P2, control. `src/app/dashboard/usage-table.tsx:14–31` sums every key quota, then `:60–65` calls the arithmetic difference “seconds remaining”. `:145–154` renders this as Total/project balance. Expired/revoked status is independently rendered (`:79–82`, `:169–175`); these keys still contribute unused quota to the total. `src/lib/dashboard/usage.ts:47–67` includes all matching key-store records.

Playground grants are ordinary project-attributed key records: `src/app/api/playground/token/route.ts:134–148` labels them playground with expiry, `:187` assigns the project, and `:216–225` separately clamps each grant against the **lifetime ledger**. The summed quota is neither reusable time on old expired keys nor the account's current lifetime allowance. E.g. one expired 300-second key with 30 seconds consumed produces a Total “270 seconds remaining”. It is historical unused allocation, which cannot be spent on that key. This synthetic example is source arithmetic, not measured account state.

Desired: retain historical consumed usage and expired/revoked records, but label historical per-grant allocation honestly and show usable allowance only from the authoritative ledger if the page needs that figure. API quotas and playground lifetime allowance must remain distinguishable, and revoked/expired unused allocation must not read as currently available credit. Do not silently drop historical consumption or change enforcement.

Reproduction plan: render actual UsageTable with consumed expired and revoked playground fixtures, active grants, multiple grants from one lifetime budget, and unlimited records; compare each displayed label with the underlying budget scope. Prove the existing account read's ledger value independently before adding it. Test old grants, released unused grants, active reservation, exhausted lifetime budget and API-only groups. Tenant/credential boundaries remain unchanged.

Overlap: closed #191 covered no-data/failure/freshness and period labels; #197 added the playground's lifetime figure and expressly separated dashboard scope; #226 handled exhausted pre-Start state. #283 owns durable allowance across account deletion, not presenting summed issued-grant quotas as current credit. #27/#34 are broad epics, not this concrete display defect. No metering pipeline or billing activation is needed.

## 3. Show the actual availability deadline of a saved recording

Suggested P3, control, a practical enhancement rather than a runtime defect. History shows only “Kept for” a duration (`src/app/dashboard/history-panel.tsx:245–253`); detail shows the period “after it ran” (`src/app/dashboard/sessions/[sessionId]/session-detail.tsx:214–215`). Someone returning to an older recording must calculate whether it will still be available tomorrow before choosing whether to export it.

The source already provides an authoritative effective `expires_at` (`src/lib/sessions.ts:52–59`), including shortened settings. Root source review clarified: getSessionDetail first drops it from the detail projection, and the UI shapers also omit it (`src/lib/dashboard/data.ts:111–127`, `:160–168`), and the view types omit it (`src/lib/dashboard/types.ts:4–13`, `:55–67`). Desired: carry that existing deadline to history/detail and display it in local time via the existing LocalTime pattern, as the time it becomes unavailable; do not promise exact physical erasure at that instant. Preserve duration context and avoid new timers/notifications. Existing account/settings choices and policy are untouched.

Reproduction plan: render actual history/detail for a recording close to expiry and another retained for weeks; compare displayed deadline to supplied effective expiry. Exercise lowered retention, raising retention without extending an old session, local date rollover and timezone, older response without expiry, and source unavailable/deleted states. No destructive live operation is required to prove the presentation; later live proof uses existing permitted test users.

Overlap: #242 corrected effective retention/expiry returned by the backend but did not surface a deadline in these UI shapers; #299 owns failed download recovery; #303 owns navigation discovery. This does not repeat storage enforcement (#106/#216), local spool expiry (#282) or physical version cleanup (#263). It can be omitted if the orchestrator judges the present duration sufficient; it should not be filed as a correctness regression.

## Rejected or deferred ideas

- AudioContext resume/state recovery: source constructs context after awaited preflight/acquisition and never calls resume; however, no actual suspended/interrupted browser behavior was reproduced here. Browser gesture policy varies. **Do not file merely from missing resume().** Root should only promote with an actual suspended context that causes the capture failure, distinguishing policy simulation from real browser proof.
- Transcript controls/layout, paused-reading retention, final-result focus, incomplete exports, long-word wrap, saved-session navigation and download error context: already #295–#304.
- Generic device selector, microphone preflight test, pause/resume, searchable/renamable recording library and playback speed: insufficient current evidence; avoid inventing a feature wishlist.
- Settings uncertain-outcome recovery/retention explanation: settled #206/#207; source includes authoritative read/recovery and storage-off wording. No separately reproduced regression.
- Recordings identification/export filenames/creation context: #299 already owns recording context; do not split without showing a distinct acceptance gap.

No skill observation beyond the existing lesson to reproduce source findings and distinguish source/fixture/live proof.
