"""#234: decode exactly the audio each live session sent, on the fixed engine.

The page drops the audio played before its socket opens, so a live session
carries file[offset : offset + audio_seconds], with audio_seconds exact (the
worker's session.completed) and offset unknown to about a second. Decode that
window for a grid of offsets through the engine's own end-of-stream path (no
extra padding), keep the offset whose transcript best matches the live
finals, and report whether the live tail lacks any word that decode has.

    python decode-live-windows.py <live dir> <out.json>   (Slurm; imports
    dicon_serve/scripts/reproduce_session_tail.py for the artifact decode)
"""

import difflib
import json
import sys
from pathlib import Path

import numpy as np
import soundfile as sf

sys.path.insert(0, "/home3/adnan/repos/SpeechRelay/dicon_serve/scripts")
import reproduce_session_tail as rst  # noqa: E402

ART = "/home3/adnan/data/TS_ASR/session_tail/artifact/run-13969/prequant_cpu"
SORT = (
    "/home3/adnan/.cache/huggingface/hub/models--nvidia--diar_streaming_sortformer_4spk-v2.1/"
    "snapshots/fafaab5faa1617a0ca52d38dd3dc4bd636800d3d/diar_streaming_sortformer_4spk-v2.1.nemo"
)
# audio_seconds from the worker's session.completed lines (worker-logs-234-final).
RUNS = {
    "ami_TS3003b_1045": 57.4808125,
    "mlc_american_1165": 81.6818125,
    "mlc_british_460": 33.481375,
}
OFFSETS = [round(0.6 + 0.1 * i, 1) for i in range(17)]


def words(speakers):
    return [w["w"] for s in sorted(speakers, key=lambda s: s["slot"]) for w in s["words"]]


def main():
    live, out = Path(sys.argv[1]), sys.argv[2]
    from dicon_serve.pipeline import Pipeline, PipelineConfig

    pipe = Pipeline(PipelineConfig(prequant_artifact=ART, sortformer_nemo=SORT, threads=8))
    report = {}
    for clip, seconds in RUNS.items():
        run = json.loads((live / "runs-234" / f"{clip}-0.json").read_text())
        finals = {}
        for _, text in run["trace"]["received"]:
            e = json.loads(text)
            if e.get("type") == "transcript.final":
                finals.setdefault(e["speaker"], []).extend(e["text"].split())
        mine = [w for k in sorted(finals) for w in finals[k]]
        audio, rate = sf.read(str(live / f"{clip}.wav"), dtype="float32")
        assert rate == rst.RATE
        n = int(round(seconds * rate))
        tried = []
        for off in OFFSETS:
            start = int(off * rate)
            dec = rst._decode(pipe, audio[start : start + n])
            ref = words(dec["speakers"])
            ratio = difflib.SequenceMatcher(a=ref, b=mine, autojunk=False).ratio()
            tried.append((ratio, off, dec))
        ratio, off, dec = max(tried, key=lambda t: t[0])
        cut = off + seconds
        tail = [
            {**w, "slot": s["slot"], "file_end_s": round(off + w["end"], 2)}
            for s in dec["speakers"]
            for w in s["words"]
            if w["end"] >= seconds - rst.TAIL_S
        ]
        ref = words(dec["speakers"])
        m = difflib.SequenceMatcher(a=ref, b=mine, autojunk=False)
        hit = {i for b in m.get_matching_blocks() for i in range(b.a, b.a + b.size)}
        flat = [(s["slot"], w) for s in sorted(dec["speakers"], key=lambda s: s["slot"]) for w in s["words"]]
        lost = [
            {"w": w["w"], "slot": sl, "file_end_s": round(off + w["end"], 2)}
            for i, (sl, w) in enumerate(flat)
            if i not in hit and w["end"] >= seconds - rst.TAIL_S
        ]
        report[clip] = {
            "audio_seconds": seconds,
            "best_offset_s": off,
            "match_ratio": round(ratio, 4),
            "ratios": {o: round(r, 4) for r, o, _ in tried},
            "file_cut_s": round(cut, 2),
            "decode_tail_words": len(tail),
            "live_lacks": lost,
            "decode_last_words": " ".join(ref[-10:]),
            "live_last_words": " ".join(mine[-10:]),
        }
        print(clip, json.dumps(report[clip])[:400], flush=True)
    Path(out).write_text(json.dumps(report, indent=1))


if __name__ == "__main__":
    main()
