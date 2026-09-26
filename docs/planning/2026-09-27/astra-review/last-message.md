[Report written](docs/planning/2026-09-27/astra-review/REPORT.md).

Key findings:

- N3 speaker IDs 4–7 are silently dropped by the playground.
- No matched accuracy comparison establishes whether N3/800 ms degraded quality.
- The proposed ONNX binary uses a 30.4-second profile.
- Cited HEAT timing did not test the selected trained HEAT4 weights.

106 focused tests passed. Production was untouched.