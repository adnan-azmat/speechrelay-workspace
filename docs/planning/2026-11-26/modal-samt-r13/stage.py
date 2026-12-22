"""Stage the accepted r13 code, model assets and previous synthetic audio."""
import hashlib
import json
import shutil
from pathlib import Path

import modal

home = Path("/home3/adnan")
repo = home / "DiCoN_NTU"
folder = Path("/tmp/speechrelay-samt-r13-20261126")
folder.mkdir(exist_ok=True)
contract = json.loads(
    (repo / "reports/samt_pnc_20261124/eval_v4/wit_cm_r13/nsf_dev/CONTRACT.json").read_text()
)["contract"]
assert contract["att_context"] == [70, 13] and contract["dec"] == "pncsafe_cm"


def digest(path):
    sha = hashlib.sha256()
    with path.open("rb") as stream:
        for block in iter(lambda: stream.read(1 << 20), b""):
            sha.update(block)
    return sha.hexdigest()


for name, sha in contract["sources"].items():
    source = Path(name)
    assert source.is_relative_to(home) and source.suffix == ".py"
    assert digest(source) == sha, f"Source differs from witness: {source}"
    destination = folder / source.relative_to(home)
    destination.parent.mkdir(parents=True, exist_ok=True)
    shutil.copyfile(source, destination)

for relative in (
    "reports/full_ff128500_eval_20261013/source/prefix_n3_current_v1.py",
    "reports/dicon_v2_20261017/source/n3d_precompute_v1.py",
):
    destination = folder / "DiCoN_NTU" / relative
    destination.parent.mkdir(parents=True, exist_ok=True)
    shutil.copyfile(repo / relative, destination)

for package in ("research20260924/short-experiments/dicon", "dicoc-r2t2-repair/dicoc"):
    directory = home / "DiCoN_NTU-worktrees" / package
    for source in (*directory.rglob("*.py"), *(directory / "txt_norm").glob("*.json")):
        destination = folder / source.relative_to(home)
        destination.parent.mkdir(parents=True, exist_ok=True)
        shutil.copyfile(source, destination)

nemo = home / "repos/n3d/Speech/nemo"
for source in nemo.rglob("*.py"):
    if not source.is_file():
        continue
    destination = folder / source.relative_to(home)
    destination.parent.mkdir(parents=True, exist_ok=True)
    shutil.copyfile(source, destination)

assets = {
    "se_dicon": home / "exp/DiCoN/se_dicon/se_dicon.nemo",
    "ff128": repo / "reports/sol_acoustic_refinement_20261012/train_ff128_v1/checkpoint_step500.pt",
    "widelora": repo / "reports/wide_dataset_campaign_20261022/trackB_widelora/checkpoints/checkpoint_update1500_nojoint_a065.pt",
    "stack5": repo / "reports/opus_next_idea4_dcfds_contrastive_20261019/train_c4/checkpoint_update3000.pt",
    "center": repo / "reports/opus_next_idea4_dcfds_contrastive_20261019/assets/feat_center_v1.npy",
    "adapter": repo / "reports/samt_pnc_20261124/train/full_out_res_v1/checkpoint_update1200.pt",
}
for key, source in assets.items():
    expected = contract["adapter_sha"] if key == "adapter" else contract["ckpt_shas"][key]
    assert digest(source) == expected, f"Checkpoint differs from witness: {source}"

n3 = home / ".cache/huggingface/hub/models--nvidia--Nemotron-3-Diarization/snapshots/f667ed73aee57d40cc39428eb768b4fd87a0a29e/Nemotron-3-Diarization.nemo"
audio = home / "data/TS_ASR/long_session_245/clip/mix_2spk_120s.wav"
volume = modal.Volume.from_name("speechrelay-samt-r13-t4-20261126", create_if_missing=True)
with volume.batch_upload() as batch:
    for source in assets.values():
        batch.put_file(source, "/" + str(source.relative_to(home)))
    batch.put_file(n3, "/n3d.nemo")
    batch.put_file(audio, "/two-speaker-120s.wav")
    batch.put_file(audio.with_name("mix_2spk_3600s.wav"), "/two-speaker-long.wav")
print("Pinned sources and model assets staged.", flush=True)
