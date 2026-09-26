# Owner demo window, N3 fp32 staged on the live worker (2026-09-26/27 UTC)

Owner request in session 17: bring the fleet up for a demo with the released
Nemotron-3-Diarization in fp32, and check backend and frontend first.

- Window opened 22:59:51Z (ready 23:02:23Z), safety timer closes it at 03:02Z.
- Candidate image `dicon-n3-demo:9ebdea7` built on worker instance 26 from the
  production image with only the package replaced (core `9ebdea7`, which
  contains the #249 merge `2b88060`); host diarizer file replaced by the
  SHA-verified N3 checkpoint (`stage.sh`, `activate.sh`, the #249 procedure).
  The VMSS model and published bundle are unchanged: the next scale-up starts
  on the old image.
- Metadata on both containers: SE-DiCoN-en (int8, `model_int8.pt` sha256
  unchanged), Nemotron-3-Diarization fp32, att_context [70,9], diar [8,2].
- Backend (`backend-result.txt`): MT 120.01 s streamed in 122.9 s, 2 speakers,
  2 finals; TS 30 s with 12 s enrollment, target final; unauthenticated 401.
- Frontend (`ui-result.json`, screenshots): exempt test user, Chromium
  file-backed microphone, 45.35 s, two speakers, close 1000, no page or server
  errors, keyboard start.
- The playground stays two speakers (control issues `speakers_2`); the worker
  serves at most four. Eight speakers with HEAT is research (#196), not staged.

Compatibility and lifecycle only: no cpWER, latency or capacity claim.
