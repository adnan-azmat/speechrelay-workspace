"""Mix synthetic voices and derive reveal cues from synthesis token durations."""
import json
import subprocess
from pathlib import Path
import numpy as np
import soundfile as sf
root=Path(__file__).resolve().parents[4]
out=Path(__file__).resolve().parent
source=out/'intermediate'
source.mkdir(exist_ok=True)
generation=json.loads((out/'generation.json').read_text())
rows={r['id']:r for r in generation['utterances']}
rate=generation['rate']
result={}
for variant,river in [('marketing','river'),('playground','river-playground')]:
    names=['question','cafe',river]
    starts=[0.25,2.35,2.525-rows[river]['tokens'][0]['start']]
    duration=max(start+rows[name]['seconds'] for name,start in zip(names,starts))+0.35
    samples=int(round(duration*rate))
    mix=np.zeros((samples,2),dtype=np.float32)
    cues=[]
    for name,start,gains in zip(names,starts,[(0.65,0.65),(0.72,0.44),(0.44,0.72)]):
        signal,sr=sf.read(out/f'{name}.wav');assert sr==rate
        at=int(round(start*rate))
        mix[at:at+len(signal)]+=signal[:,None]*np.array(gains)[None,:]
        words=[t for t in rows[name]['tokens'] if any(c.isalpha() for c in t['text'])]
        expected=4 if name=='question' else 2 if name=='cafe' else 3
        assert len(words)==expected
        cues.append({'start':round(start+words[0]['start'],4),'end':round(start+words[-1]['end'],4),'words':[round(start+w['start'],4) for w in words]})
    assert np.max(np.abs(mix))<1
    sf.write(out/f'{variant}-mix.wav',mix,rate,subtype='PCM_16')
    subprocess.run(['ffmpeg','-hide_banner','-loglevel','error','-y','-i',str(out/f'{variant}-mix.wav'),'-codec:a','libmp3lame','-b:a','80k','-map_metadata','-1',str(source/f'conversation-{variant}.mp3')],check=True)
    result[variant]={'duration':round(samples/rate,4),'turns':cues}
(out/'intermediate-cues.json').write_text(json.dumps(result,indent=2)+'\n')
print(json.dumps(result,indent=2))
