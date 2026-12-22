# Modal T4 load baseline

One Tesla T4, two physical CPU cores, and 16 GiB of RAM in a private ephemeral Modal Function. SpeechRelay core `04883c8` used the prior experimental FP32 GPU HEAT4 path and N3 dense attention with diarizer batch size one. The earlier CPU comparison used HEAT4 int8. Each session declared two speakers. Concurrent sessions replayed the same synthetic two-speaker clip in phase, paced in 320 ms chunks. This measured the engine directly, without the production WebSocket or browser.

The screen required a transcript and one completion per session, worst p99 partial delay at most 3 s, engine work below one second per audio second, and no more than 0.5 s growth in median queue delay from the first to the last 30 seconds. The sweep increased concurrency until failure and then tested the highest passing count on a different five-minute, two-speaker clip.

The capacity applies to the stated configuration and clips. Native SAMT punctuation and other speaker limits need separate measurement.

| Streams | Audio per stream | Wall time | Worst p99 partial delay | Work per audio second | Pass |
|---:|---:|---:|---:|---:|:---|
| 1 | 120 s | 120.81 s | 0.76 s | 0.289 | Yes |
| 2 | 120 s | 121.55 s | 1.02 s | 0.550 | Yes |
| 3 | 120 s | 122.37 s | 1.40 s | 0.841 | Yes |
| 4 | 120 s | 136.39 s | 14.92 s | 1.118 | No |
| 3 | 300 s | 302.24 s | 1.24 s | 0.850 | Yes |

On the five-minute run, median queue delay went from 0.38 s to 0.41 s. PyTorch reserved 4.76 GiB and peak process RSS was 6.49 GiB. All trials ran on the same worker instance: True.
