# Modal CPU load baseline

Private Modal Functions run the existing SpeechRelay HEAT4 int8 recognizer with N3 diarization from core `04883c8`. This experiment uses the prior synthetic two-speaker clips and declares two speakers on every session. Native SAMT + N3D with the u1200 punctuation adapter was evaluated on CUDA and requires a CPU serving build for its own test.

Each worker has a hard CPU and 8 GiB memory cap. The test feeds 320 ms audio chunks at real time, starting one session, then increasing concurrent sessions until the first failure or four. A 120-second trial passes when every session yields words and one completion, each session's p99 partial delay is at most 3 s, aggregate engine time is below one second per audio second, and the median queue delay in the last 30 seconds is no more than 0.5 s above the first 30 seconds. A five-minute test confirms the largest passing count when available. Concurrent sessions replay the same clip in phase.

## Two physical cores

One 120-second stream completed in 227.79 seconds. Engine work was 1.870 seconds per audio second. Median queue delay rose from 2.85 s in the first 30 seconds to 88.77 s in the last. Partial delay was 47.08 s median and 105.77 s p99. Peak process RSS was 3.30 GiB. Average process CPU consumption was 1.93 physical cores over the run. The cgroup throttle counter was unavailable. The first app stopped during initialization due to an undefined name in the experiment's metadata serialization. The corrected retry completed and returned the measurements in `result.json`.

This worker failed the real-time screen at one two-speaker session. It was not tested at higher concurrency.

## Capacity sweep

| Physical cores | Streams | Audio per stream | Wall time | Worst p99 partial delay | Peak process RSS | Pass |
|---:|---:|---:|---:|---:|---:|:---|
| 2 | 1 | 120 s | 227.79 s | 105.77 s | 3.30 GiB | No |
| 4 | 1 | 120 s | 166.04 s | 44.22 s | 3.30 GiB | No |
| 6 | 1 | 120 s | 128.09 s | 7.57 s | 3.26 GiB | No |
| 7 | 1 | 120 s | 153.31 s | 31.67 s | 3.29 GiB | No |
| 8 | 1 | 120 s | 123.00 s | 1.68 s | 3.30 GiB | Yes |
| 8 | 2 | 120 s | 252.64 s | 130.43 s | 3.18 GiB | No |
| 8 | 1 | 300 s | 328.57 s | 26.45 s | 3.78 GiB | No |

The eight-core five-minute run averaged 7.69 process CPU cores. Its median queue delay went from 0.40 s to 25.10 s. Both concurrent streams completed in the two-session trial, but median queue delay went from 6.68 s to 116.07 s. All results are engine-path measurements. The actual CPU model was unavailable inside the container, and different workers were used across sizes and some trials. The seven-core result was slower than six, so the sweep does not isolate the performance effect of a one-core change. The five-minute trial used a different two-speaker clip. Speaker-count tiers, production traffic, and native SAMT capacity remain unmeasured.
