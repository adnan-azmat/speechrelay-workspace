# N3 / 800 ms UI and backend verification

Issue [#249](https://github.com/adnan-azmat/speechrelay/issues/249),
PR [#250](https://github.com/adnan-azmat/speechrelay/pull/250).

On 2026-09-27 (Singapore time), clean core source `d5206e8` was built on the
existing Azure worker's pinned production image. Only the package and temporary
host diarizer file changed. All six ASR files and the Torch/NeMo runtime were
preserved. Source defaults and README review corrections are in `b3b0f2c`.

| Check | Result | Evidence |
|---|---|---|
| Real browser microphone through public playground | Passed; 45.35 s, two speaker finals, close 1000, no errors | `ui-result.json`, `ui-events.json`, `ui-text.txt` |
| Desktop/tablet/phone rendering | Inspected at 1440/768/375 px; both speaker labels, completion and actions visible | Four PNG screenshots |
| Keyboard start | Passed | `ui-result.json` |
| MT backend WebSocket and final tail | Passed; 120.0108125 s, two speaker finals | `backend-e2e.txt` |
| TS enrollment/backend and final tail | Passed; 12 s enrollment, 30.0049375 s stream, target final | `backend-e2e.txt` |
| Actual settings on both containers | N3, ASR [70,9], diarizer [8,2], blank bias 0.5 | `backend-summary.txt` |
| Artifact integrity and production runtime | All ASR files unchanged; Torch 2.6.0+cpu; packaged license/provenance present | `production-receipt.txt` |
| Fast tests | 801 passed, 16 skipped | `fast-tests.txt` |
| Azure cleanup | Both tiers at zero, closed probe passed, temporary resources removed | `cleanup.json`, `cleanup.txt` |

The browser used Chromium's file-backed microphone, not a physical microphone.
The test WAV is the existing 120-second two-speaker clip under
`/home3/adnan/data/TS_ASR/long_session_245/clip/`; UI input had five seconds of
leading silence. TS enrollment repeats the first six clean seconds to make
twelve. These are compatibility/lifecycle checks, not cpWER, measured word
latency, sustained concurrent capacity or target-selection accuracy claims.

The UI harness originally read `speaker_id` instead of the protocol's `speaker`
field in its summary. The saved full trace was correct; both labels were then
asserted from that trace and the summary/harness corrected. A first backend
harness attempt used `docker cp`, which rejects a read-only root filesystem;
writing through `docker exec` into the existing writable `/tmp` fixed the test
setup. Neither required a service change.

The temporary candidate did not update the VMSS desired image or published model
bundle. A future enduring rollout must publish both new code and the pinned N3
checkpoint while preserving the ASR bundle. The fleet is closed after the test.

The owner separately requested hosting options: see [HOSTING_OPTIONS.md](HOSTING_OPTIONS.md).
Those are planning recommendations; no always-on/Spot/autoscaling change was
made. Azure price data was queried from the public retail API and saved here.
