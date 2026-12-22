"""Validate the saved observations and summarize unique worker instances."""

import hashlib
import json
from pathlib import Path

root = Path(__file__).parent
reports = sorted(
    [json.loads(p.read_text()) | {"file": p.name} for p in root.glob("results-*.json")],
    key=lambda r: r["started_utc"],
)
summary = {"arms": {}, "excluded_runs": [], "pending_runs": []}
for report in reports:
    if report["status"] != "passed":
        key = "pending_runs" if report["status"] == "running" else "excluded_runs"
        summary[key].append({"file": report["file"], "status": report["status"]})
        continue
    arm = summary["arms"].setdefault(report["arm"], {
        "fresh_ready_s": [], "warm_ready_s": [], "seen_instances": [],
        "reused_cold_candidates": 0, "streams": [], "startup_breakdowns": [],
    })
    last_ready_instance = None
    for call in report["calls"]:
        if call["kind"] == "ready_after_idle":
            instance = call["result"]["instance"]
            if instance in arm["seen_instances"]:
                arm["reused_cold_candidates"] += 1
            else:
                arm["seen_instances"].append(instance)
                arm["fresh_ready_s"].append(call["client_wall_s"])
                arm["startup_breakdowns"].append(call["result"]["startup"])
        elif call["kind"] == "ready_warm":
            assert call["result"]["instance"] in arm["seen_instances"]
            arm["warm_ready_s"].append(call["client_wall_s"])
            last_ready_instance = call["result"]["instance"]
        elif call["kind"] == "stream":
            stream = call["result"]["stream"]
            assert len(stream["per_session"]) == stream["sessions"]
            assert all(s["completed"] == 1 and s["word_count"] > 0 for s in stream["per_session"])
            assert stream["paced"]
            arm["streams"].append({
                "file": report["file"],
                "client_wall_s": call["client_wall_s"],
                "same_instance_as_ready": call["result"]["instance"] == last_ready_instance,
                **{key: value for key, value in stream.items() if key != "timeline"},
            })

cpu_rate = 3600 * (8 * 0.0000131 + 8 * 0.00000222)
gpu_rate = 3600 * (0.000222 + 2 * 0.0000131 + 16 * 0.00000222)
summary["price_arithmetic"] = {
    "source": "https://modal.com/pricing", "checked_date": "2026-10-20",
    "cpu_8_cores_8_gib_usd_per_hour": cpu_rate,
    "l4_2_cores_16_gib_usd_per_hour": gpu_rate,
    "billing": "Configured-resource base-rate arithmetic, not measured provider charges; CPU bursting can increase charges.",
    "example": "100 isolated ten-minute sessions, three idle minutes each; no overlap; startup uses observed ranges.",
    "monthly_example_usd": {},
}
for name, values in summary["arms"].items():
    times = values["fresh_ready_s"]
    if name.endswith("Snapshot"):
        times = times[1:]
    if times:
        rate = gpu_rate if name.startswith("L4") else cpu_rate
        summary["price_arithmetic"]["monthly_example_usd"][name] = [
            100 * (600 + 180 + min(times)) / 3600 * rate,
            100 * (600 + 180 + max(times)) / 3600 * rate,
        ]
summary["source"] = json.loads((root / "source.json").read_text())
summary["harness_sha256"] = {
    p.name: hashlib.sha256(p.read_bytes()).hexdigest() for p in root.glob("*.py")
}
(root / "summary.json").write_text(json.dumps(summary, indent=2) + "\n")
for name, arm in summary["arms"].items():
    print(name, "fresh readiness s", [round(v, 3) for v in arm["fresh_ready_s"]])
    for stream in arm["streams"]:
        print("  stream", stream["audio_seconds"], "s x", stream["sessions"],
              "work/audio", round(stream["compute_seconds_per_audio_second"], 3),
              "partial p50/p99", [(round(s["partial_lag_s"]["p50"], 3),
                                     round(s["partial_lag_s"]["p99"], 3)) for s in stream["per_session"]])
print("Pending:", summary["pending_runs"])
