# Additional product, offering and website evaluation — 2026-10-04

The owner requested another evaluation beyond correctness, with multiple agents and no duplicate tasks. Three Sol medium lanes reviewed offering/onboarding, visual composition and everyday workflows. Root independently examined their findings, compared open and relevant closed issue bodies, reviewed path history, reproduced four functional boundaries and inspected fresh local screenshots. Eight distinct follow-ups were filed; no product implementation or deployment was performed in this evaluation.

## Accepted follow-ups

| Issue | Priority/type | Improvement |
| --- | --- | --- |
| [#305](https://github.com/adnan-azmat/speechrelay/issues/305) | P2 bug | Stop presenting expired or revoked grant quota as usable remaining allowance |
| [#306](https://github.com/adnan-azmat/speechrelay/issues/306) | P2 bug | Recover truthfully when the active microphone source ends |
| [#307](https://github.com/adnan-azmat/speechrelay/issues/307) | P2 bug | Split and pace buffered PCM in the published browser streaming example |
| [#308](https://github.com/adnan-azmat/speechrelay/issues/308) | P2 bug | Stop the WAV quickstart upload and report failure when its stream terminates |
| [#309](https://github.com/adnan-azmat/speechrelay/issues/309) | P3 enhancement | State English-only support before visitors start evaluating speech |
| [#310](https://github.com/adnan-azmat/speechrelay/issues/310) | P3 enhancement | Reduce mobile documentation whitespace so the first task reaches the screen sooner |
| [#311](https://github.com/adnan-azmat/speechrelay/issues/311) | P3 enhancement | Give confirmed-empty session history a clear path to a first recording |
| [#312](https://github.com/adnan-azmat/speechrelay/issues/312) | P3 enhancement | Show when a saved recording becomes unavailable using its effective expiry |

Each issue has one status:ready label, repository scope, exact evidence, owned paths, intended outcome, acceptance and applicable skill/check references. The exact final GitHub bodies and labels are in [issues/github-verified.json](issues/github-verified.json). These are engineering follow-ups and optional product refinements, not new release gates or changes to owner-held access/cost/legal decisions.

## Independent findings and evidence

- **Historical quota versus available budget:** the actual UsageTable with a synthetic expired 300-second playground grant, consumed 30 seconds, displays 270 seconds remaining at total/project/row levels. A revoked unlimited record changes the total to Unlimited. This is reproduced UI wording/arithmetic, not an account's measured available balance. Preserve historical consumption while naming its scope correctly.
- **Lost microphone:** after accepted speech, an ended track/event leaves actual Playground in Listening with Finish visible, AudioContext running and socket open without stream.end at all three widths. The probe stops a synthetic track and explicitly emits ended; stop alone emits no source-loss event. Hardware unplug/permission revocation and a live worker were not tested.
- **Buffered browser example:** executing the exact displayed source sends a ten-second Int16Array in one 320000-byte message against the documented 64000-byte/two-second default. Ten one-second chunks also send before any timer; this demonstrates the unpaced example, not live queue occupancy/rejection.
- **WAV example closure:** accepted then close1006 leaves one active interval, no clear/failure exitCode, and the next tick attempts 32000 binary bytes after close. This is a fake-transport lifecycle proof; real Node subprocess exit still belongs to implementation acceptance.
- **Language expectations:** English-only support is settled in docs Limits and DECISIONS 2026-09-25, but marketing rendered entry text and playground source omit it before evaluation. Putting the accepted limitation near try/start is useful without adding a language feature or accuracy claim. No affected-user frequency was measured.
- **Docs density:** at 375px the current Quickstart header ends at y73, topics begins y137, title y237, first task y562 and first command pre y902. A 900px viewport therefore reaches the task late. Improve responsive whitespace while retaining readable text, section hierarchy and the implemented sidebar/disclosure.
- **Empty history:** a complete successful empty component response offers Check again and an erasure-settings link, while creation is left to global navigation. Add a contextual first-recording invitation only in the truthful confirmed-empty state. The fixture wrapper's duplicate heading is not a product defect.
- **Recording deadline:** sessionFields already computes effective expires_at; list returns it, but getSessionDetail and dashboard UI projections omit it. Display the existing availability deadline so a returning user can decide when to export. Source review and earlier duration-only screenshots support this enhancement; a missed export or live expiry was not measured. Root corrected the lane's claim that the detail projection already forwarded the value.

[Browser results](browser-results.json), [example results](example-results.json), [microphone results](microphone-results.json) and [receipts](receipts/) preserve measured outputs. Root inspected five contact sheets representing **15 fresh captures at 375/768/1440px**: Quickstart, confirmed-empty history, loaded retention, expired-grant usage and ended-microphone playground. Docs uses actual unchanged production-built Next pages; control uses real components in a localhost wrapper, without full authenticated routes. Playground uses the existing local socket/API/audio fixtures and actual unchanged production build. All states and speech data are synthetic. Topics disclosure keyboard Enter opens/closes at narrow widths with visible outline; this is not a complete keyboard or screen-reader acceptance claim. Reduced-motion contexts were used; no WebKit, Firefox or touch-hardware audit was performed.

## Deduplication and proposals not filed

The open queue was read before evaluation and again immediately before issue creation. No new issues had appeared between those snapshots. Related closed scopes were read, including #35/#108/#164/#170/#180/#191/#197/#203/#208/#229/#230/#242/#267. Each accepted issue explains its distinct trigger/outcome and relationship to those completed tasks and #281–#304.

The broader candidate reports remain [OFFERING.md](OFFERING.md), [VISUAL.md](VISUAL.md) and [WORKFLOWS.md](WORKFLOWS.md). Their suggested priorities are preliminary; final issue labels are authoritative.

Not filed:

- Repeated live-header, finished-content, save action, recordings discovery, homepage hero, transcript ordering/scroll/wrap and download recovery proposals: already #295–#304.
- Retention selector-before-refresh hierarchy: observed, but weaker than the accepted improvements; existing refresh is important for unconfirmed save recovery. Keep the suggestion in VISUAL.md rather than adding another task now.
- Missing AudioContext resume/state listener: no actual suspended/interrupted capture failure was proved. A source omission alone does not establish a browser-policy defect.
- Device picker, pause/resume, transcript search/renaming, playback speed or a new history surface: no demonstrated task failure justifies expanding the offering here.
- SDK, batch, hosted status, billing/API activation, reconnect productization, benchmarks or a new brand: existing issue scopes or owner holds, not new owner-free gaps.

## Checks, current state and continuation

The existing displayed-example tests still pass: **18 tests across two files**. The separate probes expose boundaries those tests do not cover; no product regression test or implementation changed. Product site HEADs remain www bf8541a, docs e581f2a, play bab5dad, control 9651bf7. No new production build is claimed; the preceding audit's unchanged builds were served.

A separate implementation session marked #281/#282/#283 in progress during this evaluation and modified core files. This evaluation did not inspect, accept, stage, reset or commit that work. Preserve its progress and let live GitHub/handoff state govern continuation. The final doctor observed dicon_serve main e97863c clean and CI green after that separate session advanced it; control has ongoing uncommitted work and its local doctor reports fail, while control/play still report failing CI. Www/docs/status are clean with green CI. This audit did not diagnose or alter the other session’s changes and did not rerun a workflow. Existing owner holds remain separate. Workspace tests passed 49; the overall doctor remains fail. Exact output and final issue read-back are in receipts and issues/github-verified.json.

No owner input is needed for these ready follow-ups. Reuse the same kickoff prompt from the workspace README; the evolving handoff/issue queue supplies session tasks.

## Reproduction setup

Use the existing unchanged site builds and repository dependencies; do not install new browser tooling. Serve www/docs/play with `pnpm exec next start --hostname 127.0.0.1 --port 3231`, `3232` and `3100` respectively from their owning directories. Run the preceding production-audit/render-fixture.cjs and serve /tmp/sr-audit-control-fixture on localhost:3235. Run render-usage.cjs and serve /tmp/sr-evaluation-usage on localhost:3237. Then run browser.cjs and microphone.cjs from this report; the latter imports the existing playground e2e fixtures. Run examples.cjs directly for the fake-transport probes. Each script writes its result JSON here and raw screenshots under /tmp/sr-additional-evaluation. The five committed sheets show the first 900px at all widths. These localhost servers were stopped after capture; no fleet window was opened.
