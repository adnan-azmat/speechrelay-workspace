# Focused playground and recordings UI/UX audit — 2026-10-04

The second pass found **five more owner-free P2 tasks** and extended #291's history recovery criteria. These are specific user-flow defects, not a redesign. Product source, deployment, storage and access settings were not changed. Two Sol medium auditors reviewed transcript and recordings source; root independently reproduced the findings, inspected 27 local browser screenshots and exercised keyboard controls. All new issues are open with one status:ready label, priority, repository scope, exact acceptance and verification instructions.

| Issue | Repository | Work |
| --- | --- | --- |
| [#295](https://github.com/adnan-azmat/speechrelay/issues/295) | speechrelay-play | Keep returning speakers’ unfinished words at the current conversation position |
| [#296](https://github.com/adnan-azmat/speechrelay/issues/296) | speechrelay-play | Preserve the paused transcript reading window beyond the visible word limit |
| [#297](https://github.com/adnan-azmat/speechrelay/issues/297) | speechrelay-play | Keep incomplete outcomes truthful in playground result headings and exports |
| [#298](https://github.com/adnan-azmat/speechrelay/issues/298) | cross-repo | Wrap long transcript words in live and saved conversation views on mobile |
| [#299](https://github.com/adnan-azmat/speechrelay/issues/299) | speechrelay-control | Keep recording context and show recovery when transcript or audio download fails |

[#291](https://github.com/adnan-azmat/speechrelay/issues/291) now also requires a successful older-recording retry to clear stale error/sign-in guidance and show the new sync state. Root reran the actual HistoryPanel hook fixture: two rows loaded after a 503/retry success, but the old failure alert remained; its expected recovery assertion failed. This belongs to the existing recovery task rather than a duplicate issue.

## What was observed

- **Returning speech:** at audio positions 1, 5 and 9, Speaker 1's new unfinished word was shown in Speaker 1's position-1 turn above Speaker 2's position-5 reply. It will jump to a new turn on commitment. Ordinary separated speech, not overlap policy. All three widths reproduced it.
- **Long-session reading:** after 1500 words, scroll to the first visible line and append three more words. The same scrollTop now shows word3 instead of word0; paused reading content was evicted. Full downloads still contain every word. Keyboard Jump to latest scrolls correctly but removes its focused button and leaves focus on BODY at all three widths; #296 includes both reading anchor and focus acceptance.
- **Incomplete result/export:** Stop without final transcript produces the headline Session complete, detail Session stopped, and an unconfirmed-transcript warning lower down. Downloaded bytes retain all eight speakers plus Unknown speaker but omit that warning. #297 covers honest result classification and matching export qualification, including active snapshots, cancellation, timeout and disconnection.
- **Long-word mobile layout:** live Conversation is 291 px wide but its content requires 436 px; saved Conversation is 341 versus 464. A long German compound word is clipped until horizontal scrolling. The document itself stays 375 px wide, so page-overflow checks missed it. At 768/1440 the same fixture fits. #298 preserves exact words/exports while wrapping prose in both apps.
- **Download recovery:** actual history → recording → Back to session history works with the local fixture. Clicking a transcript download that responds JSON 401 replaces the entire history document with API JSON, losing the list and recovery controls. Actual endpoint source also returns JSON 404/503. #299 covers text/JSONL/audio and player fallback while preserving direct-to-storage audio delivery.

## Scope, evidence and checks

Audited play `bab5dad387f0fd041c7cc7d872b9153007449072` and control `9651bf7c7128d426165c7fe7d9a6b091d67cf716`. Both main checkouts stayed clean. Read owning AGENTS, relevant decisions, the Transcript design principles and UI flow/failure/responsive/screenshot references. The open queue and related closed #142/#165/#201/#252/#267/#269/#270/#271/#272 were checked before filing; #284 and #290 are separate previously filed fixes. No blocked launch/billing/hosting work was duplicated.

Local production-build playground used existing project socket/API/microphone fixtures, with no worker connection or real token. Control was bundled from actual HistoryPanel/SessionDetail/SessionAudio components with synthetic sessions, a localhost fixture wrapper and controlled download responses. This is component/browser behavior proof; the wrapper is not live OAuth or a full authenticated Next.js route. No new production build is claimed in this pass; the unchanged builds from the preceding audit were used.

Root's focused existing tests: play transcript/overlap/terminal **31 passed**; control transcript/detail/request **49 passed**. The additional history-retry audit assertion **fails as intended** against current source; no product regression test was changed. All browser probes ended successfully after using a correct media transport fixture. Screenshots were inspected at **375/768/1440px**, with reduced motion, all eight speaker labels plus unknown, ordinary returning turns, long transcripts, result/export, history/detail/download errors and unbroken words. Keyboard Enter exercised timestamp playback and Jump to latest. No screen reader, touch hardware, WebKit/Firefox or production account was tested; no all-browser accessibility pass is claimed.

Cold timestamp playback was deliberately investigated and **did not produce an issue**. An initial whole-file-200 audio stub incorrectly lost its seek. With correct Accept-Ranges and 206/Content-Range behavior, a fresh preload=none player at readyState 0 starts at 59.7–59.74 s for a 1:00 timestamp, including the approved 0.3 s lead. A second loaded click starts at 59.7 s. This happened at all three widths; trace and 120 s WAV duration are in recordings-results.json. The transport lesson is recorded in docs/LESSONS.md. No claim about live SAS refresh or Azure playback was inferred.

Normal speaker labels, shape/color identification, overlap lanes, the 1500-word cap itself, full-session download preservation, neutral unknown output and separate dashboard history remain accepted. A minor missing unknown entry in the live legend was observed but not promoted into another task because its words/name are preserved and the substantive reading failures take priority. No speaker-name customization, alternative brand, new history feature or decorative layout work was invented.

## Visual hierarchy and website experience

The additional [look, feel and content critique](visual/README.md) records five ready P3 enhancements #300–#304: live transcript prominence, finished-result focus, save/view action priority, direct recordings discovery and wide homepage composition. These are recommendations backed by the existing inspected screenshots and source, not implemented changes or new launch gates.

## Reproduce

- [Browser script](browser.cjs): start play with its existing fixture build at localhost:3100 and run Node. It imports the repository's e2e fixtures and never uses a live worker.
- [Recordings renderer](render-recordings.cjs) creates /tmp/sr-recordings-fixture; [browser script](recordings-browser.cjs) targets its localhost:3236 server. The WAV and sessions are synthetic; the controlled media response supports byte ranges. Full start/stop commands are in receipts.
- [Browser result data](browser-results.json), [recordings results](recordings-results.json), [inspected screenshots](screenshots/), synthetic downloaded files and [receipts](receipts/) preserve observed behavior.
- [Transcript lane](TRANSCRIPT.md), [recordings lane](RECORDINGS.md), [history retry test/config](repros/) and [exact GitHub task inventory](issues/proposals.json) hold source analysis, acceptance and execution paths. Receipts normalize terminal whitespace only.

The next implementation session remains #281 → #282 → #283, followed by #284; these existing P1 tasks outrank the new P2 UI work. The new playground tasks can be grouped later around the same transcript/render/export paths. No owner input is required for this ready engineering backlog. #93 remains parked and CI billing remains blocked separately.
