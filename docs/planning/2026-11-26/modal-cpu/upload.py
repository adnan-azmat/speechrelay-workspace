from pathlib import Path
import modal

root = Path("/home3/adnan")
volume = modal.Volume.from_name("speechrelay-cpu-baseline-20261126", create_if_missing=True)
with volume.batch_upload() as batch:
    batch.put_directory(root / "exp/heat4-int8-artifact-20260927/heat4_int8", "/heat4_int8")
    batch.put_file(root / ".cache/huggingface/hub/models--nvidia--Nemotron-3-Diarization/snapshots/f667ed73aee57d40cc39428eb768b4fd87a0a29e/Nemotron-3-Diarization.nemo", "/sortformer.nemo")
    batch.put_file(root / "data/TS_ASR/long_session_245/clip/mix_2spk_120s.wav", "/two-speaker-120s.wav")
