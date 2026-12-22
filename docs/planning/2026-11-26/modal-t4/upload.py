from pathlib import Path

import modal

home = Path.home()
volume = modal.Volume.from_name("speechrelay-t4-load-20261126", create_if_missing=True)
with volume.batch_upload() as batch:
    batch.put_directory(home / "exp/DiCoN_refine20260925/artifacts/heat4", "/")
    n3 = home / ".cache/huggingface/hub/models--nvidia--Nemotron-3-Diarization/snapshots/f667ed73aee57d40cc39428eb768b4fd87a0a29e/Nemotron-3-Diarization.nemo"
    batch.put_file(n3, "/sortformer.nemo")
    clips = home / "data/TS_ASR/long_session_245/clip"
    batch.put_file(clips / "mix_2spk_120s.wav", "/two-speaker-120s.wav")
    batch.put_file(clips / "mix_2spk_3600s.wav", "/two-speaker-long.wav")
