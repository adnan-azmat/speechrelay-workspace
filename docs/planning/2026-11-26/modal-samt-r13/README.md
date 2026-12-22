# Native SAMT r13 and N3D on a Modal T4

One private Tesla T4 worker with two physical CPU cores and 16 GiB system RAM processed the existing synthetic 120-second two-speaker clip. The two stages ran sequentially in separate Python processes. SAMT used the accepted `[70,13]` model recipe, u1200 adapter and `pncsafe_cm` decoder. The staged SAMT checkpoint and source hashes matched the frozen r13 witness. N3D used the stock checkpoint, with two passes as in the accepted research inputs. The 0.32-second pass supplies conditioning features. The 1.04-second pass supplies speaker masks and arrivals.

| Stage | Wall time | PyTorch peak reserved VRAM |
|---|---:|---:|
| N3D 0.32-second features | 15.62 s | |
| N3D 1.04-second masks | 5.23 s | |
| N3D total | 20.85 s | 0.61 GiB |
| SAMT r13 including native punctuation decode | 20.96 s | 4.82 GiB |
| Sum of the timed stages | 41.81 s | |

The sum is 0.3484 compute seconds per second of audio. SAMT emitted 787 tokens. The timers exclude model loading and N3D warm-up. Results come from one clip and describe replay throughput. They do not measure live partial delay, combined resident GPU memory, or concurrent capacity.

The original N3D FlexAttention kernel requested 81,920 bytes of shared memory against the T4 limit of 65,536. The retry used the N3D encoder's existing dense masked attention branch. No transcript parity check against the original attention kernel was run. SAMT consumed N3D outputs after both diarization passes finished, and decoded collected encoder features. Live capacity requires interleaving N3D, SAMT encoding and token emission and retaining separate state per session.

Raw evidence is in `result-120s.json` and `runtime.log`.
