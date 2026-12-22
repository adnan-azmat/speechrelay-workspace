"""Upload complete model bundles and the public/synthetic benchmark clip."""

from pathlib import Path

import modal

int8 = Path("/home3/adnan/exp/heat4-int8-artifact-20260927/heat4_int8")
fp32 = Path("/home3/adnan/exp/DiCoN_refine20260925/artifacts/heat4")
n3 = Path("/home3/adnan/.cache/huggingface/hub/models--nvidia--Nemotron-3-Diarization/")
n3 = n3 / "snapshots/f667ed73aee57d40cc39428eb768b4fd87a0a29e/Nemotron-3-Diarization.nemo"
audio = Path("/home3/adnan/data/TS_ASR/long_session_245/clip/mix_2spk_120s.wav")
for path in [int8 / "manifest.json", int8 / "model_int8.pt", fp32 / "heat4.nemo",
             fp32 / "manifest.json", n3, audio]:
    assert path.is_file(), f"missing experiment input: {path}"

volume = modal.Volume.from_name("speechrelay-experiment-20261020", create_if_missing=True)
with volume.batch_upload() as batch:
    batch.put_directory(int8, "/heat4_int8")
    batch.put_directory(fp32, "/")
    batch.put_file(n3, "/sortformer.nemo")
    batch.put_file(audio, "/two-speaker-120s.wav")
print("Complete model bundles uploaded; no production credentials or recordings.")
