"""Research-only ASR encoder arms (Astra REPORT-2, 2026-09-28).

  rel-sdpa  NeMo's own `use_pytorch_sdpa` path for the 24 relative-position
            attention layers (same maths, scores fused into SDPA)
  poscache  each layer's `linear_pos(pos_emb)` is reused when the positional
            input is the very same tensor slice; the per-channel dynamic int8
            Linear's output depends only on its input, so reuse is exact
  both      the two together
  joint-logits  greedy argmax on the joint's raw logits instead of log-softmax.
            Blank bias is already folded into the joint's bias and nothing reads
            decoder scores (confidence is None), so labels match except on exact
            ties; the per-symbol log-softmax over 1025 outputs is skipped.
  stack     poscache + joint-logits (the exact ASR arms together)
  pointwise the Conformer convolution module's two kernel-1 Conv1d layers
            computed as an fp32 linear over the same weights (#259, workspace
            docs/planning/2026-09-28/engine-259/); summation order can differ
"""

import torch

ARMS = ("control", "rel-sdpa", "poscache", "both", "joint-logits", "stack", "pointwise")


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


class _PointwiseAsLinear(torch.nn.Module):
    def __init__(self, conv):
        super().__init__()
        assert conv.kernel_size == (1,) and conv.groups == 1 and conv.stride == (1,) and conv.padding == (0,)
        self.weight = torch.nn.Parameter(conv.weight.detach()[:, :, 0].contiguous(), requires_grad=False)
        self.bias = None if conv.bias is None else torch.nn.Parameter(conv.bias.detach(), requires_grad=False)

    def forward(self, x):  # (B, C, T)
        return torch.nn.functional.linear(x.transpose(1, 2), self.weight, self.bias).transpose(1, 2)


def apply(arm: str, asr_model) -> dict:
    if arm not in ARMS:
        raise ValueError(f"unknown ASR arm {arm!r}")
    layers = [m for m in asr_model.modules() if hasattr(m, "linear_pos") and hasattr(m, "use_pytorch_sdpa")]
    assert len(layers) == 24, f"expected 24 relative-position attention layers, found {len(layers)}"
    for m in layers:
        if arm in ("rel-sdpa", "both"):
            m.use_pytorch_sdpa = True
        if arm in ("poscache", "both", "stack"):
            m.linear_pos = _CachedPositions(m.linear_pos)
    if arm == "pointwise":
        from nemo.collections.asr.parts.submodules.conformer_modules import ConformerConvolution

        convs = [m for m in asr_model.modules() if isinstance(m, ConformerConvolution)]
        assert len(convs) == 24, f"expected 24 convolution modules, found {len(convs)}"
        for m in convs:
            m.pointwise_conv1 = _PointwiseAsLinear(m.pointwise_conv1)
            m.pointwise_conv2 = _PointwiseAsLinear(m.pointwise_conv2)
    if arm in ("joint-logits", "stack"):
        # Since core 6c63d5d the served HeatPipeline already sets False.
        assert asr_model.joint.log_softmax in (None, False), "expected the automatic CPU log-softmax"
        asr_model.joint.log_softmax = False
    return {"layers": len(layers), "linear_pos_type": type(layers[0].linear_pos).__name__,
            "joint_log_softmax": asr_model.joint.log_softmax}


def cache_stats(asr_model) -> dict:
    caches = [m for m in asr_model.modules() if isinstance(m, _CachedPositions)]
    return {"hits": sum(c.hits for c in caches), "misses": sum(c.misses for c in caches)}
