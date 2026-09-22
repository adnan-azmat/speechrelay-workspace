# Final Café demo — #223

The owner selected Café, requested longer but partially overlapping replies,
removed “Together”, approved the resulting conversation and requested deletion of
/demo-preview. These decisions are recorded in core DECISIONS.md. The final demo
is on the www homepage and the playground (two-speaker variant). No preview route,
extra explanatory labels, external media service or runtime dependency remains.

Jon: “The café has a table outside.” Noor: “By the river, if the weather holds.”
Jon leads by 0.6 seconds; shared speech lasts 1.325 seconds, then Noor finishes
alone. This is authored synthetic timing, not a measured SpeechRelay latency claim.
Clips are 59,804 bytes (marketing) and 58,844 bytes (playground). Muted preload,
sound/pause/replay, media-time word cues and accessible/static fallbacks remain.

## Verification

- www: 230 tests; play: 264 unit tests and 53 Chromium fixture journeys.
- docs: 187 tests; control: 404; status: 91; core governance: 17.
- Main-agent source review and inspected 375/768/1440 paper/ink captures in REVIEW.md.
- Browser checks cover solo/overlap/solo phases, word-time synchronization, mute,
  pause/resume/replay, keyboard focus, reduced motion, no-JS and print.
- Controlled pending-play/missing-file failure fixtures recover and retry.
- Homepage first-load gzip 175.1 kB / 180 kB budget; playground 186.7 kB / 200 kB.
- Production public browser playback and removed-preview HTTP 404 are recorded
  in public-browser.log/json. No live inference/account mutation is implied.
- Synthesis was Slurm job 13900, pinned Kokoro model revision recorded in
  generation.json. Voice and ambience provenance in shared README; package_audio.py
  and raw WAVs reproduce the mix. No clipped PCM samples; no hardware listening
  test is claimed. The owner viewed and approved the final words.

## Pushed revisions

| Repository | Revision |
| --- | --- |
| www shared producer | `389609c` |
| www final (preview removed) | `3c639a8` |
| play | `a607527` |
| docs | `2eada31` |
| control | `c390608` |
| status, undeployed | `9ffe803` |
| core owner decisions | `30468ff` |
| workspace | this record's commit |

All four consumers pin producer 389609c and compare byte-for-byte. Exact-revision
CI/Production correlation and final clean-SHA receipts are in adjacent logs.
The final www route-removal commit does not change shared files.

Next session: #221 diagnostic safety, then #215 bounded history synchronization.
No owner input needed for the next session. UI-QUEUE.md is the requested overview
of remaining UI/UX work, distinguishing implementation from pending review and gates.

Final publication checks: all product revisions have green GitHub CI; successful
Production records match the four deployed site revisions. Core final decisions
are pushed and their CI passed. Every moved product checkout has a clean-SHA local
receipt. The core governance receipt initially timed out under load; direct tests
passed 17/17, and the subsequent normal receipt run passed both declared checks.
Workspace tests pass 32/32. #223 is closed after public playback and preview-removal
verification; all recorded owner answers are resolved.
