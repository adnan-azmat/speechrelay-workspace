"""Generate authored demo clips and model-derived word cues on a Slurm CPU worker."""
import hashlib
import json
from pathlib import Path
import numpy as np
import soundfile as sf
import torch
from huggingface_hub import HfApi, snapshot_download
from kokoro import KModel, KPipeline

out = Path(__file__).resolve().parent
torch.set_num_threads(4)
torch.manual_seed(223)
repo = 'hexgrad/Kokoro-82M'
revision = 'f3ff3571791e39611d31c381e3a41a3af07b4987'
voices = ['af_heart', 'am_fenrir', 'af_bella']
root = Path(snapshot_download(repo, revision=revision, token=False, allow_patterns=['config.json', 'kokoro-v1_0.pth', *[f'voices/{v}.pt' for v in voices]]))
model = KModel(repo_id=repo, config=str(root/'config.json'), model=str(root/'kokoro-v1_0.pth')).eval()
pipeline = KPipeline(lang_code='a', repo_id=repo, model=model, device='cpu')
rows=[]
for name, text, voice in [('question','Where shall we meet?','af_heart'),('cafe','The cafe has a table outside.','am_fenrir'),('river','By the river, if the weather holds.','af_bella'),('river-playground','By the river, if the weather holds.','af_heart')]:
    result = list(pipeline(text, voice=str(root/f'voices/{voice}.pt'), speed=0.95))
    assert len(result)==1
    result=result[0]
    audio=result.audio.numpy()
    sf.write(out/f'{name}.wav', audio, 24000, subtype='PCM_16')
    tokens=[{'text':t.text,'start':t.start_ts,'end':t.end_ts} for t in result.tokens if t.start_ts is not None]
    rows.append({'id':name,'text':text,'voice':voice,'seconds':len(audio)/24000,'tokens':tokens})
    print(name, tokens, flush=True)
(out/'generation.json').write_text(json.dumps({'model':repo,'revision':revision,'weights_sha256':hashlib.sha256((root/'kokoro-v1_0.pth').read_bytes()).hexdigest(),'rate':24000,'utterances':rows},indent=2)+'\n')
