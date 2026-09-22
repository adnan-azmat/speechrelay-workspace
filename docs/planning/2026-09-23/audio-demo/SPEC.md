# Three optional-audio demo previews

Owner requested removal of visible “Speech to text Demo” and “Free playground:
two speakers”, audio synchronized to words, and chose distinct synthetic voices.
They then specified preloading, initially muted, sound/replay controls, and three
online alternatives with possible ambience. They will choose the final demo.

Publish an unlinked, noindex www /demo-preview page: Clean voices, quiet Café,
and breezy Riverside. All three share the same short overlapping exchange and
word timing. Preload same-origin MP3s, keep them inaudible until a user gesture,
provide sound/pause/replay, and allow only one audible option at a time. Text
follows media time; buffering cannot outrun it. Handle rejected play, mute while
loading, replay while running, reduced motion and unmount. Full static text
works without JS and when printing. No external speech service, microphone,
inference API, paid service or runtime dependency. Slurm handles synthesis.

Owned: www local preview component/CSS, route, cue JSON, public media, scoped
tests and sitemap test (exclude only the explicitly noindex preview). Preserve
homepage/shared component/consumer pins until owner selection. Final selection
will be implemented producer-first and re-pinned once. Decision/standing/handoff
records stay current. No legal, storage, auth, serving or commercial gate changes.

SpeechRelay UI skill: flow-planning, copy-clarity, responsive-adaptation,
failure-states, screenshot-critique. Verify actual media decode/time versus text,
preload/no audible autoplay, keyboard/focus, one audible player, failure paths,
375/768/1440 in paper/ink, no-JS/reduced-motion/print. Model token times and authored
mixes are not live ASR proof. Keep asset provenance and real test/deployment logs.

Existing publication authority plus this explicit online-preview request permits
the comparison page. Final homepage replacement requires the owner's selection.
Ask with links after deployment; recommendation is not approval. If unanswered,
record the exact pending choice and safe alternate #221 then #215.
