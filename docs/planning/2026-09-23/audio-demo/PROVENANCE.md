# Synthetic preview audio provenance

Authoring source: [Kokoro](https://github.com/hexgrad/kokoro) 0.9.4 and Misaki 0.9.4;
[model card](https://huggingface.co/hexgrad/Kokoro-82M) declares Apache-2.0.
Model revision `f3ff3571791e39611d31c381e3a41a3af07b4987`, weights SHA-256
`496dba118d1a58f5f3db2efc88dbdc216e0483fc89fe6e47ee1f2c53f18ad1e4`.
Voices: Mara `af_heart`, Jon `am_fenrir`, Noor `af_bella`. No custom voice cloning.
No model weights or engine ship in the website, and no runtime third-party request.

Generated using a separate authoring venv with existing torch, through Slurm:
13884 exposed an unsupported accented token; 13885 completed with “cafe”, the
pronunciation-equivalent spelling. Generation outputs retain token times; every
spoken word must have a cue. `generation.json`, `generate.py` and `.sbatch`
record exact synthesis. First submission with 8G could not match this cluster's
memory configuration; existing mem=0 convention was used for the actual jobs.

`package_audio.py` creates the shared synthetic speech mix. `package_previews.py`
adds deterministic filtered noise and synthesized cup rings, with fade-in/out and
measured headroom. No sampled music or external ambience recording is used.
Clean, Café and Riverside are 42,524-byte stereo MP3s, each with a 4.175-second
source timeline. `mix-checks.json` gives peak and speech/background RMS; no PCM
sample clips. Both replies start at 2.525s on this authored timeline. This timing
is not a SpeechRelay latency/performance claim. Cues are synthesis-duration-based;
they are not measured ASR output. Browser testing separately checks decoded media
clock versus word visibility. No claim of a hardware listening test is made.

The raw WAVs and synthesis scripts are retained here for reproduction. Public
assets are only the three MP3s under www public/audio. The preview is noindex,
unlinked from navigation/sitemap, and the existing homepage stays unchanged until
the owner chooses. Consumer pins remain unchanged during this comparison round.
