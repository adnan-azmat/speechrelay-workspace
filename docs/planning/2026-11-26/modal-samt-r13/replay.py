"""Measure the two accepted r13 stages in separate processes on one T4."""
import argparse
import json
import os
import sys
import time
from pathlib import Path
from types import SimpleNamespace

import numpy as np
import soundfile as sf
import torch

root = Path("/home3/adnan/DiCoN_NTU")
temporary = Path("/tmp/samt-r13-n3-inputs.npz")
parser = argparse.ArgumentParser()
parser.add_argument("stage", choices=("n3d", "samt"))
parser.add_argument("--seconds", type=int, required=True)
args = parser.parse_args()

torch.set_num_threads(2)
torch.backends.cuda.matmul.allow_tf32 = False
torch.backends.cudnn.allow_tf32 = False
assert torch.cuda.get_device_capability() == (7, 5)
wave, rate = sf.read("/weights/two-speaker-120s.wav", dtype="float32", frames=args.seconds * 16000)
assert rate == 16000 and len(wave) == args.seconds * rate
if args.stage == "n3d":
    sys.path.insert(0, str(root / "reports/dicon_v2_20261017/source"))
    os.environ["N3D_EXPERIMENTAL_CACHE"] = "0"
    os.environ["N3D_INMODEL_DILATE"] = "0"
    from n3d_precompute_v1 import Capture, PrefixN3

    from nemo.collections.asr.modules import transformer_encoder

    encoder = transformer_encoder.TransformerEncoder
    original = encoder.forward_internal

    def dense_forward(self, audio_signal, length, bypass_pre_encode=False, for_export=False):
        return original(self, audio_signal, length, bypass_pre_encode=bypass_pre_encode, for_export=True)

    encoder.forward_internal = dense_forward
    runner = PrefixN3(checkpoint="/weights/n3d.nemo", preset=320, bounded_frontend=True)
    capture = Capture(runner)

    def profile(chunk, right, audio, features):
        runner.m.chunk_len = chunk
        runner.m.chunk_right_context = right
        runner.m._check_streaming_parameters()
        return capture.stream(audio, capture=features)

    profile(3, 1, wave[:10 * rate], True)
    profile(9, 4, wave[:10 * rate], False)

    def run():
        started = time.perf_counter()
        features = profile(3, 1, wave, True)
        torch.cuda.synchronize()
        feature_seconds = time.perf_counter() - started
        masks = profile(9, 4, wave, False)
        return features, masks, feature_seconds

else:
    sys.path.insert(0, str(root / "scripts/samt_pnc_20261124"))
    from samt_pnc_eval_v4 import make_system

    adapter = root / "reports/samt_pnc_20261124/train/full_out_res_v1/checkpoint_update1200.pt"
    config = SimpleNamespace(right=13, system="u2", dec="pncsafe_cm", adapter=str(adapter), adapter_off=False)
    evaluate, _, contract = make_system(config)
    with np.load(temporary, allow_pickle=False) as data:
        inputs = dict(wave=wave, q=data["q"], arr=data["arr"], feat_all=data["feat"])

    def run():
        return evaluate(inputs, "modal-synthetic")

torch.cuda.synchronize()
torch.cuda.reset_peak_memory_stats()
started = time.perf_counter()
result = run()
torch.cuda.synchronize()
elapsed = time.perf_counter() - started
summary = dict(stage=args.stage, seconds=args.seconds, wall_s=elapsed,
               rtf=elapsed / args.seconds, gpu=torch.cuda.get_device_name(),
               gpu_peak_reserved_gib=torch.cuda.max_memory_reserved() / 2**30)
if args.stage == "n3d":
    captured, masks, feature_seconds = result
    features = np.concatenate((captured["pre"], captured["deep"]), axis=1).astype(np.float32)
    frame_count = len(masks["prob"])
    if len(features) < frame_count:
        features = np.pad(features, ((0, frame_count - len(features)), (0, 0)), mode="edge")
    np.savez(temporary, q=masks["prob"], arr=masks["arrivals"], feat=features[:frame_count])
    summary.update(frames=frame_count, feature_032_s=feature_seconds, masks_104_s=elapsed - feature_seconds)
else:
    summary["contract"] = {key: contract[key] for key in ("att_context", "dec", "adapter_sha", "ckpt_shas")}
    summary["output_type"] = type(result).__name__
    if isinstance(result, dict):
        summary["output_keys"] = sorted(result)
        summary["token_count"] = sum(map(len, result.get("ids", [])))
print("MODAL_SAMT_RESULT " + json.dumps(summary), flush=True)
