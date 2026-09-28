"""Slurm-only review probes; no mutations of the core checkout."""
import os
assert os.environ.get('SLURM_JOB_ID')
import json
from pathlib import Path
import torch
from torch.nn.attention.flex_attention import flex_attention, create_block_mask
from dicon_serve.streaming.n3_private.transformer_encoder import _dense_masked_attention
from dicon_serve.model.asr_fast_paths import CachedProjection

torch.set_num_threads(2)
torch.manual_seed(42)
result = {'job_id': os.environ['SLURM_JOB_ID'], 'torch': torch.__version__, 'attention': []}
for dtype in (torch.float32, torch.bfloat16):
 for lengths in ([17, 9], [0, 9]):
  lens = torch.tensor(lengths)
  q, k, v = [torch.randn(2, 4, 17, 16).to(dtype) for _ in range(3)]
  def mask(b,h,qidx,kidx): return kidx < lens[b]
  bm = create_block_mask(mask,B=2,H=1,Q_LEN=17,KV_LEN=17,device='cpu')
  km = (torch.arange(17)[None,:] < lens[:,None])[:,None,None,:]
  with torch.inference_mode():
   a = _dense_masked_attention(q,k,v,km)
   b = flex_attention(q,k,v,block_mask=bm)
  finite = torch.isfinite(a) & torch.isfinite(b)
  result['attention'].append(dict(dtype=str(dtype), lengths=lengths, dense_finite=bool(torch.isfinite(a).all()), flex_finite=bool(torch.isfinite(b).all()), equal=bool(torch.equal(a,b)), max_finite_diff=float((a[finite]-b[finite]).abs().max())))
inner = torch.nn.Linear(4,4,bias=False)
cached = CachedProjection(inner).eval()
x = torch.ones(1,3,4)
with torch.no_grad():
 first = cached(x).clone()
 inner.weight.add_(1)
 result['stale_after_weight_change'] = not torch.equal(cached(x),inner(x))
 cached._cache.clear()
 output = cached(x)
 output.add_(100)
 result['caller_can_poison_cache'] = not torch.equal(cached(x),inner(x))
 cached._cache.clear()
 cached(x)
with torch.autocast('cpu',dtype=torch.bfloat16), torch.no_grad():
 result['autocast_cached_dtype'] = str(cached(x).dtype)
 result['autocast_inner_dtype'] = str(inner(x).dtype)
# Exact-logit order can collapse to a tie after log_softmax rounding.
logits = torch.tensor([[1., 1.+torch.finfo(torch.float32).eps, 100.]])
# Explicitly test a near-maximum pair whose subtraction rounds together.
for exponent in range(-26,0):
 logits = torch.zeros(1,1025); logits[0,1] = 2.**exponent
 if logits.argmax(-1).item() != logits.log_softmax(-1).argmax(-1).item():
  result['argmax_counterexample'] = {'delta':2.**exponent,'raw':int(logits.argmax(-1)),'logsoftmax':int(logits.log_softmax(-1).argmax(-1))}
  break
out = Path('/home3/adnan/exp/astra-review3-20260928') / ('correctness-'+os.environ['SLURM_JOB_ID']+'.json')
out.write_text(json.dumps(result,indent=2)+'\n')
print(json.dumps(result,indent=2))
