# Café authoring provenance

Kokoro 0.9.4 / Misaki 0.9.4, same isolated authoring environment as the initial
preview. Model [Kokoro-82M](https://huggingface.co/hexgrad/Kokoro-82M) is Apache-2.0;
[engine source](https://github.com/hexgrad/kokoro). Revision and weight SHA-256
are pinned/recorded in generation.json. Mara af_heart, Jon am_fenrir, Noor af_bella;
no custom voice cloning. Models/engine are not shipped in the website.

Slurm CPU job 13900 generated four utterances with word timings. Café is spelled
cafe in the synthesis input to preserve the tokenizer's word timing; display copy
retains the accent. The playground's last reply is a separate Mara rendering,
not Noor's voice relabelled. package_audio.py mixes voices and deterministic
filtered room tone with synthesized cup rings. There is no external sampled music
or ambience recording. No paid service, model run on the login node or runtime
third-party media request.

Raw WAVs, generation script, scheduler script, generation JSON and final mix
metrics are retained here. Final public assets live only in www/play, about 60 KB
each. Model-derived cue times illustrate an authored conversation, not measured
ASR output. Browser checks verify decoded media time versus word display; no
physical listening test is claimed.
