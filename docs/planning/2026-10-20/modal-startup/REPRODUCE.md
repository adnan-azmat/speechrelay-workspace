# Reproduce the private experiment

These commands create billable resources. Follow the authorization and bounded
cleanup policy in the decisions record, not just these instructions.

From the workspace root, with Modal authenticated and the same existing artifact
paths present:

```sh
python docs/planning/2026-10-20/modal-startup/prepare.py
python docs/planning/2026-10-20/modal-startup/upload.py
modal deploy docs/planning/2026-10-20/modal-startup/dense.py
python docs/planning/2026-10-20/modal-startup/runner.py --force-cold --cold-repeats 2
modal app stop speechrelay-startup-20261020-dense
```

The preparer exports the pinned clean core commit and applies the single exact
research override. Inspect source-override.diff and source.json. Dependencies
reuse the original constraints and CUDA image recipe; no production env is
included. The GPU artifact must include its adjacent manifest. No CPU int8
weights are needed for this pass.

For WebSocket testing, create `/tmp/speechrelay-modal-startup-auth` with 0600
permissions and a random `secrets.token_urlsafe(32)` value, without printing it.
Then deploy websocket.py and run ws_client.py. Its URL must match the new
workspace deployment URL; change the non-secret URL in the client if needed.
Use `--force-cold --repeats 1` after previous clients finish, and verify worker
removal. The transport uses a separate research wire format with binary float32
PCM, not the production API contract. The client paces the entire 120-second
clip and tests missing-auth rejection after completion.

`snapshot.py` and `runner.py --snapshot` preserve the attempted GPU snapshot
arm. No readiness/restore measurement completed on this follow-up attempt;
inspect snapshot-observation.json and runtime logs before retrying it. The
first pass's successful snapshot results are in ../modal-experiments/README.md.

Always stop these three experiment apps, poll until no containers remain, delete
only `speechrelay-startup-20261020` volume, remove the temporary auth file and
record cleanup. Inspect billing.py output separately; billing arrives later.
The five-minute idle window continues billing while a worker is reserved.
