# Live-paced SAMT r13 capacity on Modal T4

One private worker with a Tesla T4, two physical CPU cores, and 16 GiB of host RAM. The accepted r13 SAMT checkpoint, u1200 adapter, class-merged decoder, and two N3D profiles are the same as in the earlier component replay. N3D uses dense masked attention for T4 compatibility. The test sends synthetic audio at 20 ms intervals and decodes after acoustic and diarization availability. Each session has independent N3D and SAMT process state and a full model replica. The input clips have two speakers, while the model retains all eight recognition slots.

A run passes when all sessions produce a transcript and complete, each p99 delay is at most 3 s, and median queue lag increases by no more than 0.5 s from the first to the last 30 seconds. Token delay is measured against the encoder frame end. The experiment uses local IPC and exercises genuine incremental inference without the production HTTP or WebSocket transport. It does not compare transcript accuracy against labeled reference text.

The first one-stream run processed 120 s in 120.80 s and produced 787 tokens. P99 token delay was 2.60 s. Median queue lag increased from 0.34 s to 0.64 s and the GPU's sampled peak memory usage was 5,886 MiB. The earlier sequential replay produced the same token count.

The first attempt to start two replicas concurrently timed out during loading before audio started. It is retained as a startup observation, not a capacity observation. The repeat copies the base checkpoint to the worker's local disk once and loads replicas serially before starting their audio simultaneously.

Both streams started after the sequential load. On the five-minute clip, the slower stream finished at 375.41 s, with 74.19 s p99 token delay. The two queues rose from about 0.90 s to 60.71 and 63.63 s. Both streams emitted 1,966 tokens. GPU memory peaked at 11,770 MiB. Per stream, rebuilding the conditioning arrays accounted for 218.87–226.03 s of measured preparation wall time, against 108.21–108.31 s in the encoder and 27.08–31.26 s in the decoder. Timings overlap across processes and include scheduling delays.

The next run keeps running sums for the conditioning embeddings and only recomputes soft masks for a new release and its two-frame history. A 410-frame synthetic comparison to the original full-prefix functions gave exact soft masks and a maximum absolute embedding difference of 3.874302e-07.

With incremental conditioning, two simultaneous five-minute streams passed. They finished in 301.12 s and produced the same token sequence as one another, 1,966 tokens each. The worst p99 token delay was 2.97 s. Queue medians rose from about 0.55 s to 0.69 s. Conditioning preparation fell to 5.88–5.90 s of measured wall time per stream. Peak GPU memory was 11,767 MiB. The four processes consumed 404.95 CPU-seconds in total across roughly 301 s of elapsed streaming, or 1.35 physical CPU cores on average. No labeled accuracy or runtime parity claim follows from equal token counts in the original and incremental trials.

Three sessions never entered the timed phase. The first attempt reached readiness for both stages of two sessions and for the third N3D process, then timed out waiting for the third SAMT process. A diagnostic retry reached the same point, at 8,777 MiB GPU memory, before Modal reported SIGKILL (exit 137). Modal's diagnostic indicates possible host-memory exhaustion. GPU saturation was not established. We stopped Modal's automatic rerun of the identical configuration instead of treating it as another measurement.

The verified result is two simultaneous two-speaker streams for five minutes on this prototype with incremental conditioning. It holds separate SAMT weights per stream. Production browser behavior, other speaker mixes, and shared-weight capacity remain unmeasured.

Cleanup verified after the final trial. Modal listed four stopped experiment app records and zero active SpeechRelay containers. The temporary experiment volume was deleted.
