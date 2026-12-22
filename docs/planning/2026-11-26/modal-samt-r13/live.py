"""Live-paced synthetic PCM benchmark stages, connected by a private socket."""
import argparse
import faulthandler
import hashlib
import json
import os
import sys
import time
from multiprocessing.connection import Connection
from pathlib import Path
from types import SimpleNamespace

import numpy as np
import soundfile as sf
import torch


ROOT = Path("/home3/adnan/DiCoN_NTU")
RATE = 16000


def n3_profiles():
    sys.path.insert(0, str(ROOT / "reports/dicon_v2_20261017/source"))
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

    class Profile:
        def __init__(self, chunk, right, features):
            self.chunk = chunk
            self.right = right
            self.features = features
            self.cursor = self.emitted = 0
            self.state = self.total = None

        @torch.inference_mode()
        def push(self, audio, acquired, final):
            model, m, f = runner.model, runner.m, runner.f
            sub = m.subsampling_factor
            hop, half_fft = int(f.hop_length), int(f.n_fft) // 2
            need = (self.cursor + (self.chunk + self.right) * sub - 1) * hop + half_fft + 1
            if acquired < need and not final:
                return None
            m.chunk_len, m.chunk_right_context = self.chunk, self.right
            frames, valid, first = runner._features(audio, acquired, self.cursor)
            if self.state is None:
                self.state = m.init_streaming_state(
                    batch_size=1, async_streaming=model.async_streaming, device="cuda"
                )
                self.total = torch.zeros(1, 0, 8, device="cuda")
            captured = []
            while self.cursor < valid:
                end = min(self.cursor + self.chunk * sub, valid)
                required = (end + self.right * sub - 1) * hop + half_fft + 1
                if not final and (end - self.cursor < self.chunk * sub or acquired < required):
                    break
                left = min(m.chunk_left_context * sub, self.cursor)
                right = min(self.right * sub, valid - end)
                chunk = frames[:, :, self.cursor - left - first:end + right - first]
                if model.async_streaming:
                    n_cache, n_fifo = int(self.state.spkcache_lengths[0]), int(self.state.fifo_lengths[0])
                else:
                    n_cache, n_fifo = self.state.spkcache.shape[1], self.state.fifo.shape[1]
                before = self.total.shape[1]
                self.state, self.total = model.forward_streaming_step(
                    processed_signal=chunk.transpose(1, 2),
                    processed_signal_length=torch.tensor([chunk.shape[-1]], device="cuda"),
                    streaming_state=self.state, total_preds=self.total,
                    left_offset=left, right_offset=right,
                )
                new = self.total.shape[1] - before
                if new and self.features:
                    lc = round(left / sub)
                    offset = n_cache + n_fifo + lc
                    captured.append(torch.cat((
                        capture.cap["pre"][0, lc:lc + new],
                        capture.cap["deep"][0, offset:offset + new],
                    ), dim=1).cpu().numpy().astype(np.float16).astype(np.float32))
                self.cursor = end
            count = min(self.total.shape[1], (valid + 7) // 8) if final else self.total.shape[1]
            delta = count - self.emitted
            assert delta >= 0
            if delta == 0:
                return None
            if self.features:
                result = np.concatenate(captured)[:delta]
                assert result.shape == (delta, 704)
            else:
                result = self.total[0, self.emitted:count].cpu().numpy().astype(np.float16).astype(np.float32)
            self.emitted = count
            return result

    return Profile


def n3d(audio, channel, ready, clock):
    profile = n3_profiles()
    warmup = audio[:3 * RATE]
    for spec in ((3, 1, True), (9, 4, False)):
        profile(*spec).push(warmup, len(warmup), True)
    features = profile(3, 1, True)
    masks = profile(9, 4, False)
    ready.touch()
    start = get_start(clock)
    work = 0.0
    cpu_begin = time.process_time()
    for acquired in [*range(320, len(audio), 320), len(audio)]:
        time.sleep(max(0.0, start + acquired / RATE - time.monotonic()))
        final = acquired == len(audio)
        before = time.perf_counter()
        feat = features.push(audio, acquired, final)
        prob = masks.push(audio, acquired, final)
        work += time.perf_counter() - before
        channel.send((acquired, final, feat, prob))
    torch.cuda.synchronize()
    print("LIVE_RESULT " + json.dumps({"stage": "n3d", "work_wall_s": work, "cpu_s": time.process_time() - cpu_begin, "peak_reserved_gib": torch.cuda.max_memory_reserved() / 2**30}), flush=True)


def samt(audio, channel, ready, clock):
    sys.path.insert(0, str(ROOT / "scripts/samt_pnc_20261124"))
    import samt_pnc_eval_v4 as research
    import eval_complete_u2_fast as u

    adapter = ROOT / "reports/samt_pnc_20261124/train/full_out_res_v1/checkpoint_update1200.pt"
    config = SimpleNamespace(right=13, system="u2", dec="pncsafe_cm", adapter=str(adapter), adapter_off=False)
    faulthandler.dump_traceback_later(90)
    evaluate, _, contract = research.make_system(config)
    faulthandler.cancel_dump_traceback_later()
    assert contract["att_context"] == [70, 13]
    # make_system's exact loaded modules are retained by its evaluation closure.
    bindings = dict(zip(evaluate.__code__.co_freevars, (c.cell_contents for c in evaluate.__closure__)))
    base, cond, manager = (bindings[k] for k in ("base", "cond", "mgr"))
    push = bindings["pushes"]["pncsafe_cm"]
    tokenizer = base.tokenizer
    center = bindings["center"]
    incremental = os.environ.get("SPEECHRELAY_INCREMENTAL_CONDITIONING") == "1"
    if incremental:
        from conditioning import Conditioning
        conditioning = Conditioning(u.DI, u.causal_soft_stno_masks, center)
        buffer = np.empty((8, 0, u.DI.D_IN), np.float32)
        activity = np.empty((8, 0), np.float32)
    u.set_right_context(base, 13)
    base.novel_branch.reset()
    base.novel_branch.streaming = True
    scene, bank, heads = u.scene_open(base)
    try:
        with torch.no_grad():
            decoder = u.OverlapAdaptiveDedupDecoder(
                scene.recognition.predictor, scene.recognition.joint, **research.C115
            )
        decoder._validate = u._validate_fast.__get__(decoder, type(decoder))
        stream_model = u.WarmupAdapter(scene, bank, False)
        owner = u.BoundedJointSceneWaveformSession(stream_model, session_id="modal")
        owner.geometry = geometry = u.Geometry.from_model(stream_model)
        cond.configure(alpha_film=0.25, alpha_sep=1.0, dom_gate_mode="asym_dom", gamma_dom=1.0,
                       delta_cos=0.40, gate_target="both", weight_sep_others=True)
        feature_parts, mask_parts, arrivals = [], [], []
        q = np.empty((0, 8), np.float32)
        features = np.empty((0, 704), np.float32)
        available = first = mask_first = 0
        samples, delays, queue = [], [], []
        prep_time = encode_time = decode_time = 0.0
        manager.reset()
        ready.touch()
        start = get_start(clock)
        cpu_begin = time.process_time()
        while True:
            acquired, final, feat, prob = channel.recv()
            if feat is not None:
                feature_parts.append(feat)
                features = np.concatenate(feature_parts)
            if prob is not None:
                mask_parts.append(prob)
                q = np.concatenate(mask_parts)
                arrivals.append((acquired, available, len(q)))
                available = len(q)
            expected = scene.acoustic.aligner.enc_len(len(audio))
            cursor = owner.state.acoustic.frames_committed
            count = min(geometry.frames_per_chunk, expected - cursor) if final else geometry.frames_per_chunk
            _, upper = geometry.bounds(cursor, max(1, count))
            ready_for_audio = acquired >= (upper - 1) * geometry.hop + geometry.n_fft // 2 + 1
            can_push = final or (count > 0 and available >= cursor + count and len(features) >= available and ready_for_audio)
            if can_push and count > 0:
                t0 = time.perf_counter()
                assert len(features) and len(q)
                aligned = features
                if len(aligned) < len(q):
                    aligned = np.pad(aligned, ((0, len(q) - len(aligned)), (0, 0)), mode="edge")
                aligned = aligned[:len(q)]
                if incremental:
                    begin = conditioning.frames
                    if begin < len(q):
                        embedding, activity_tail = conditioning.append(q[begin:], aligned[begin:])
                        buffer = np.concatenate((buffer, embedding), axis=1)
                        activity = np.concatenate((activity, activity_tail.T), axis=1)
                else:
                    activity = u.causal_soft_stno_masks(
                        q, arr=np.asarray(arrivals), counts=None, mode="arm4_composite",
                        l_min=6, p_floor=0.20, p_boost_min=0.55, p_hangover=0.25,
                    ).T
                    buffer = u.DI.causal_contrastive_embeddings(q, aligned, 0, len(q), center)
                if first == 0:
                    cond.begin(buffer, m_base=q >= 0.5, use_act_strict=True)
                else:
                    cond._buf = torch.as_tensor(buffer, dtype=torch.float32)
                    cond._m_base = torch.as_tensor((q >= 0.5).T, dtype=torch.float32)
                limit = max(available, expected) if final else available
                bins = activity[:, mask_first:limit]
                if limit > available:
                    bins = np.pad(bins, ((0, 0), (0, limit - available)))
                stno = np.stack([u.create_stno_masks(bins, slot) for slot in range(8)])
                t1 = time.perf_counter()
                q_chunk = q[cursor:cursor + count]
                manager.update_solo_spans(q_chunk, cursor, max_sample=acquired)
                if manager.needs_recompute():
                    manager.recompute_enrollments(audio[:acquired], device="cuda")
                active = manager.get_chunk_active_mask(q_chunk, device="cuda")
                if manager.current_memories is None:
                    base.clear_enrollment_memory()
                else:
                    base.set_enrollment_memories(manager.current_memories, manager.current_mask, active)
                with torch.inference_mode(), u.zero_hook_bypass(bank, True):
                    outputs, _ = owner.push(
                        torch.as_tensor(audio[first:acquired], device="cuda"),
                        torch.as_tensor(stno, device="cuda"), final=final, decode=False,
                    )
                torch.cuda.synchronize()
                t2 = time.perf_counter()
                first, mask_first = acquired, limit
                decoder.q_policy = q
                before = list(map(len, decoder.histories))
                with torch.inference_mode():
                    for output in outputs:
                        push(decoder, output.encoded[0].transpose(1, 2))
                torch.cuda.synchronize()
                prep_time += t1 - t0
                encode_time += t2 - t1
                decode_time += time.perf_counter() - t2
                elapsed = time.monotonic() - start
                lag = elapsed - acquired / RATE
                samples.append(acquired / RATE)
                queue.append(lag)
                for frames, previous_count in zip(decoder.token_frames, before):
                    delays.extend(elapsed - (frame + 1) * 0.08 for frame in frames[previous_count:])
            if final:
                break
        wall = time.monotonic() - start
        assert decoder.frames == expected, (decoder.frames, expected)
        raw = [tokenizer.ids_to_text(list(row)) for row in decoder.histories]
        assert any(raw) and delays
        summary = dict(
            stage="samt", frames=decoder.frames, token_count=sum(map(len, decoder.histories)),
            incremental_conditioning=incremental, cpu_s=time.process_time() - cpu_begin,
            token_sha256=hashlib.sha256(json.dumps(decoder.histories).encode()).hexdigest(),
            wall_s=wall, partial_p99_s=float(np.percentile(delays, 99)),
            queue_first_s=float(np.median([d for t, d in zip(samples, queue) if t <= 30])),
            queue_last_s=float(np.median([d for t, d in zip(samples, queue) if t >= len(audio) / RATE - 30])),
            prep_wall_s=prep_time, encode_wall_s=encode_time, decode_wall_s=decode_time,
            peak_reserved_gib=torch.cuda.max_memory_reserved() / 2**30,
        )
        print("LIVE_RESULT " + json.dumps(summary), flush=True)
    finally:
        cond.end()
        u.scene_close(base, scene, bank, heads)


def get_start(clock):
    while not clock.exists():
        time.sleep(0.05)
    return float(clock.read_text())


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("stage", choices=("n3d", "samt"))
    parser.add_argument("fd", type=int)
    parser.add_argument("seconds", type=int, choices=(120, 300))
    parser.add_argument("ready", type=Path)
    parser.add_argument("clock", type=Path)
    args = parser.parse_args()
    torch.set_num_threads(1)
    torch.backends.cuda.matmul.allow_tf32 = False
    torch.backends.cudnn.allow_tf32 = False
    assert torch.cuda.get_device_capability() == (7, 5)
    clip = "two-speaker-120s.wav" if args.seconds == 120 else "two-speaker-long.wav"
    audio, rate = sf.read("/weights/" + clip, frames=args.seconds * RATE, dtype="float32")
    assert rate == RATE and len(audio) == args.seconds * RATE
    with Connection(args.fd) as channel:
        (n3d if args.stage == "n3d" else samt)(audio, channel, args.ready, args.clock)


if __name__ == "__main__":
    main()
