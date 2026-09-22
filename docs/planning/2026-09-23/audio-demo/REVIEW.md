# Preview source review

Distinct main-agent review against www .claude/agents/reviewer.md and the
SpeechRelay UI skill. This is self-review, not independent review.

Scope matches the owner's latest direction: three alternatives on a separate
noindex comparison page, no homepage replacement before selection. Shared design
files and all four consumer checkouts are unchanged. The preview reuses identity
tokens and names speakers as well as colouring them. No dependency, external
browser request, account operation, live inference or legal prose change.

Media stays muted and paused until a sound gesture. Preloading is explicitly
owner-selected. Words read media time while audible; a silent replay uses the same
cue times with a monotonic clock. A replay counter restarts a running silent
sequence. Pausing invalidates pending play errors; muting pauses and mutes the
element before switching to the silent timeline. Another audible player pauses
and mutes this one. Hidden-page and unmount paths pause media. Rejected play shows
a recoverable status without announcing streaming words. Reduced motion shows all
text while permitting opted-in audio; no-JS/print retains full transcript.

Cues use model token durations, validated word count and monotonic bounds. The
first generation missed the accented café token and was rejected; regenerating
with cafe supplies both word cues. Final raw mixes have no clipped samples and
ambience RMS remains below speech RMS. No physical speaker/listening-device test
is claimed. Browser decode/output/synchronization checks are recorded separately.

The sitemap test keeps its exact page-membership check and excludes only the
preview, while asserting that route is noindex/nofollow. Share metadata remains
route-specific. Homepage bundle stays 174.3 kB gzip; preview 176.8 kB, both below
the unchanged 180 kB budget. All 230 unit tests pass. Final visual/audio/failure
results and inspected captures are appended before publication.

Rendered critique: inspected clean/paper at 375 and 768, clean/ink at 1440,
cafe/paper at 375, cafe/ink at 768, river/ink at 375 and river/paper at 1440.
Speaker names, coloured rules and simultaneous reply columns remain legible;
controls have visible keyboard focus and no viewport overflow. Browser captures
cover all three options at all three widths in both modes. Media-time assertions,
preloading, mute, pause/resume, replay, one audible player, nonzero decoded output,
reduced-motion/no-JS/print and rejected-play handling pass. A separate controlled
failure pass verifies pending play cancellation, frozen word timing while media
waits, missing-file feedback and successful retry. No live inference or physical
audio listening is implied. Routine preview UI acceptance is complete; selection
and shared homepage integration remain open under #223.
