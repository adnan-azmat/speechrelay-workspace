# Startup guidance checked on 2026-10-20

Primary sources and applicability to SpeechRelay:

- [Modal cold starts](https://modal.com/docs/guide/cold-start): distinguish
  waiting for capacity from application initialization. Preload weights in an
  image or volume; independent reads can run concurrently. `enter` moves work
  ahead of requests but does not remove cold latency. `scaledown_window=300`
  keeps a worker available between nearby sessions and bills idle resources.
  `min_containers=1` prevents normal scaling to zero and creates recurring cost.
- [Memory snapshots](https://modal.com/docs/guide/memory-snapshots): capture
  imports, models and warm-up in `enter(snap=True)`, recreate connections and
  identity after restore. GPU snapshots remain alpha. Caches with unused pages
  may be worth discarding before capture; new code invalidates existing
  snapshots. Storage-bound loading may see no benefit or get slower, since
  snapshots use the same distributed storage. This is an optimization to
  measure, not a latency guarantee.
- [Model weights](https://modal.com/docs/guide/model-weights): Modal recommends
  storing weights on a Volume. Our probes already do that, with no model Hub
  downloads at boot, so it cannot explain the removed compilation time.
- [Pinned NeMo restore connector](https://github.com/NVIDIA/NeMo/blob/8cad3a635a36782cb91571edcb4d1c4ec07b836e/nemo/core/connectors/save_restore_connector.py):
  `model_extracted_dir` can reuse a pre-extracted checkpoint rather than
  unpacking its archive every boot. The config-only restore extracts YAML,
  not the full weights. This is a next candidate, not a measured speedup here.

- [Region selection](https://modal.com/docs/guide/region-selection): container
  placement and input routing are separate settings. Defaults route through
  Virginia. Nearby routing could reduce our Singapore-to-US transport penalty;
  moving a container alone does not necessarily remove that path. Explicit
  broad/narrow placement currently adds 1.15x/1.75x to base usage prices. Our
  installed SDK 1.2.6 predates the current documented routing option; upgrade
  compatibility and measure before changing placement. No regional speedup was
  measured in this pass.

The direct experiment tests one hypothesis first: avoiding CUDA attention JIT
using the existing explicit dense equations and the same padding mask, limited
to the existing fp32/RoPE/full-attention/inference guards. This does not change
weights, cadence or thresholds. Transcript equality on one clip does not prove
GPU diarization or real-meeting quality parity. A proper held-out comparison
and sustained multi-session capacity test are still needed before adoption.

For the product: start preparation on the existing explicit Prepare action,
show progress, enable recording only after readiness, retain a short warm
window, and keep autoscaling down to zero. Preparation hides latency only to
the extent it overlaps real user activity. Visiting a page should not silently
reserve a GPU. A strict immediate first session after a long idle period needs
paid warm capacity unless cold readiness can meet the product target.
