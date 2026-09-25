# #53: four concurrent 3600 s two-speaker sessions on `cuj`, 2026-09-25 (session 11)

Production, one fleet window **10:05:58–12:07:14Z** (ready 10:08:45Z; 2 h 1 min,
about $1.37 at $0.68/h), one worker VM (`F16als_v6`, two containers), both
containers on image `cuj` `sha256:3cb29e55…` (`containers.log`). Both tiers
back at 0 instances, `readiness_probe.py --window closed` passing before
(`probe-closed-before.json`) and after (`window.log`).

Client: `dicon_serve/scripts/soak_concurrent.py` on the login node (a
network client only), four sockets 2 s apart through `api.speechrelay.online`
with one exempt test-user token. The exempt token carries no quota, so the
per-key slot of #246 does not apply (`scheduler.py`: `quota_key` is set only
when `quota_audio_seconds` is not None). Clip `mix_2spk_3600s.wav`
(`bfcc333d…`).

| run | audio per session | completed | lag | speaker rule | files |
| --- | --- | --- | --- | --- | --- |
| **3600 s (the #53 run)** | 3590.7 s × 4 | all four, close 1000, no errors or gaps | p50 2.00–2.01 s, p99 2.52–3.99 s, max 5.38 s; slope −4.9e-6 s/s, FLAT | **pass**: every 5-min bucket from minute 25 keeps each reference speaker at ≥ half its minute 0–25 mean (lowest 119–125 vs 160, and 396–398 vs 473) | `soak.json`, `soak.out`, `soak-words.json` |
| 3000 s (first attempt) | 3001.2 s × 4 | all four, close 1000 | slope −2.3e-5, FLAT | pass | `soak-3000s.*` |

The first attempt passed `--min-seconds 3000`, which **truncates the clip** to
that length rather than setting a floor; it does not meet #53's 3600 s bar and
is kept only as extra evidence.

Worker memory (`docker stats`, `memory.log`) over the 3600 s run:
`dicon-serve-0` 1.934 → 1.936 GiB, `dicon-serve-1` 1.969 → 1.981 GiB (10:09Z
idle: 1.64 GiB each).

`words_per_5min.py` is the #245 rule unchanged, applied to every session that
carried audio and requiring at least four. Checked before use: it still
fails the `cuh` arm C run (`../capacity-52-53/raw/C.json`) in the 25–55 min
buckets of all four sessions, and still passes the #245 single soak.

One clip, one run, one SKU and image, two speakers: evidence, not a published
capacity or session-length figure (owner, 2026-09-25: publish nothing).
