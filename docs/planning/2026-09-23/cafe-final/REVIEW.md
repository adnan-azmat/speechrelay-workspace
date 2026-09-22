# Final Café source and rendered review

Distinct main-agent review against www reviewer instructions and SpeechRelay UI
references; self-review, not an independent agent review. The owner selected Café
and authorized publication. Replaced the shared silent illustration with the
already browser-verified media-clock implementation, keeping its existing API and
playground two-speaker variant. Removed duplicate preview implementation and
unused soundscapes; the owner subsequently requested removal of the choice-only preview URL.
The route and its stylesheet are deleted, and the sitemap test again checks
all application pages without an exception.
No dependency/auth/storage/legal/API or live-serving change. Same-origin media only.

Generated all four utterances in Slurm job 13900 with the prior pinned Kokoro
revision. Cues have 4/6/7 words. Jon speaks 2.525–4.45s; Noor starts 3.125s and
finishes 5.275s (Mara's playground reply ends 5.2s). Both share 1.325s of speech,
over half Jon's utterance, with separate lead-in and finish. Neither PCM mix clips.
Café backgrounds remain below voice RMS; no physical listening claim is made.

Marketing: 230 tests pass; lint, format, types, build and bundle pass. Browser
checks at 375/768/1440 in paper/ink verify three distinct phases: Jon alone, both
replies, final reply alone. Word visibility follows decoded media time. Pause,
resume, replay, mute, keyboard focus, no-JS, reduced motion and print pass. Controlled
pending-play/missing-media failures and retry pass. Inspected captures at all three
widths in both modes: mobile replies wrap naturally inside fixed side-by-side
columns; complete figure stays compact, focus visible, no page overflow. No
Together or removed demo/playground labels remain. Cue JSON and asset size tests
cover stale assets/timing; browser checks cover behavior beyond static rendering.

Consumer integration is reviewed after the committed producer is re-pinned;
playground assets must match its own voice cue variant. The other three consumers
do not render this component, so their bundles do not load its media.

Playground: 264 unit tests and 53 Chromium fixture journeys pass. Updated old-label
locators to the named figure so idle/result ordering and active-session hiding
remain tested. The text-order assertion normalizes word-span whitespace; no claim
policy was relaxed. Browser audio checks pass at all three widths in both modes;
inspected complete captures at 375/paper, 768/ink and 1440/paper, plus live-word
captures. Two speakers remain, the final reply uses Mara's voice and matching cues,
and neither narrow columns nor controls overflow. Same codec/headroom as marketing.
Docs and status pass 187 and 91 tests; their changed files are byte-identical
supplier copies and pins only. No rendered page imports this component there.

Control: 404 unit tests pass. The only changes are the supplier's reviewed shared
files and their pins; key/auth/ownership/diagnostic behavior is unchanged. All four
consumers pin producer 389609c. The later www route deletion does not change any
shared file, so it needs no second consumer re-pin. Consumer source comparison
passes. The owner explicitly approved the final conversation during verification.
