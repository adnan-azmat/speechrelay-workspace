"""Research-only replacements for N3's CPU attention (owner request, 2026-09-28).

Served N3 uses RoPE with full attention, so its only mask is key padding
(`_make_padding_mod`). The served path builds a FlexAttention block mask per
forward and runs eager `flex_attention` on the CPU. These arms compute the same
attention another way:

  sdpa          torch's scaled_dot_product_attention with a boolean key mask
  math          softmax(q k^T / sqrt(d) masked) v, written out
  sdpa-compile  sdpa, with each Transformer block compiled by inductor

The patch refuses any configuration other than RoPE + full attention + no
causal tail, so it cannot silently change what the model computes.
"""

import torch
import torch.nn.functional as F

from dicon_serve.streaming.n3_private import transformer_encoder as te

ARMS = ("base", "sdpa", "math", "sdpa-compile")


def _attend(q, k, v, key_mask, how):
    if how == "math":
        scores = (q @ k.transpose(-2, -1)) * (q.size(-1) ** -0.5)
        scores = scores.masked_fill(~key_mask, float("-inf"))
        return torch.softmax(scores, dim=-1) @ v
    return F.scaled_dot_product_attention(q, k, v, attn_mask=key_mask)


def apply(arm: str, encoder=None) -> None:
    if arm not in ARMS:
        raise ValueError(f"unknown attention arm {arm!r}")
    if arm == "base":
        return
    how = "math" if arm == "math" else "sdpa"
    original_mha_forward = te.MultiHeadAttention.forward

    def mha_forward(self, x, block_mask=None, pos_emb=None):
        if not isinstance(block_mask, torch.Tensor):
            return original_mha_forward(self, x, block_mask=block_mask, pos_emb=pos_emb)
        assert self._uses_rope and not self._uses_rel_pos and not self.qk_norm
        B, T, _ = x.shape
        H, D = self.n_heads, self.head_dim
        q, k, v = self.w_qkv(x).view(B, T, 3, H, D).permute(2, 0, 3, 1, 4).unbind(0)
        q, k = self.rope(q, k)
        out = _attend(q, k, v, block_mask, how)
        return self.out_proj(out.transpose(1, 2).contiguous().view(B, T, self.d_model))

    original_create = te.create_block_mask

    def forward_internal(self, audio_signal, length, bypass_pre_encode=False):
        if not (self.self_attention_model == "rope" and self.attn_mode == "full" and self.causal_tail_len == 0):
            raise RuntimeError("n3patch supports RoPE full attention without a causal tail only")

        # The served forward calls create_block_mask once per forward; replace
        # that one call with a boolean (B, 1, 1, T) key mask built from `length`.
        def key_mask(mask_mod, B, H, Q_LEN, KV_LEN, device):
            return (torch.arange(KV_LEN, device=device)[None, :] < length[:, None])[:, None, None, :]

        te.create_block_mask = key_mask
        try:
            return original_forward_internal(self, audio_signal, length, bypass_pre_encode)
        finally:
            te.create_block_mask = original_create

    original_forward_internal = te.TransformerEncoder.forward_internal
    te.MultiHeadAttention.forward = mha_forward
    te.TransformerEncoder.forward_internal = forward_internal
    if arm == "sdpa-compile":
        assert encoder is not None, "sdpa-compile needs the loaded N3 encoder"
        for index, layer in enumerate(encoder.layers):
            encoder.layers[index] = torch.compile(layer, dynamic=True)
