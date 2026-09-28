"""Research-only ASR encoder arms (Astra REPORT-2, 2026-09-28).

  rel-sdpa  NeMo's own `use_pytorch_sdpa` path for the 24 relative-position
            attention layers (same maths, scores fused into SDPA)
  poscache  each layer's `linear_pos(pos_emb)` is reused when the positional
            input is the very same tensor slice; the per-channel dynamic int8
            Linear's output depends only on its input, so reuse is exact
  both      the two together
"""

import torch

ARMS = ("control", "rel-sdpa", "poscache", "both")


class _CachedPositions(torch.nn.Module):
    def __init__(self, inner, limit=8):
        super().__init__()
        self.inner, self.limit, self.cache, self.hits, self.misses = inner, limit, {}, 0, 0

    def forward(self, x):
        key = (tuple(x.shape), tuple(x.stride()), x.data_ptr(), x.dtype, x._version)
        found = self.cache.get(key)
        if found is not None:
            self.hits += 1
            return found
        self.misses += 1
        out = self.inner(x)
        if len(self.cache) >= self.limit:
            self.cache.pop(next(iter(self.cache)))
        self.cache[key] = out
        return out


def apply(arm: str, asr_model) -> dict:
    if arm not in ARMS:
        raise ValueError(f"unknown ASR arm {arm!r}")
    layers = [m for m in asr_model.modules() if hasattr(m, "linear_pos") and hasattr(m, "use_pytorch_sdpa")]
    assert len(layers) == 24, f"expected 24 relative-position attention layers, found {len(layers)}"
    for m in layers:
        if arm in ("rel-sdpa", "both"):
            m.use_pytorch_sdpa = True
        if arm in ("poscache", "both"):
            m.linear_pos = _CachedPositions(m.linear_pos)
    return {"layers": len(layers), "linear_pos_type": type(layers[0].linear_pos).__name__}


def cache_stats(asr_model) -> dict:
    caches = [m for m in asr_model.modules() if isinstance(m, _CachedPositions)]
    return {"hits": sum(c.hits for c in caches), "misses": sum(c.misses for c in caches)}
