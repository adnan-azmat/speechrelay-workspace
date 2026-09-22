"""Create three synthetic ambience studies from the same timed speech mix."""
import json
from pathlib import Path
import subprocess
import numpy as np
import soundfile as sf
from scipy.signal import butter, sosfilt
root=Path(__file__).resolve().parents[4]
out=Path(__file__).resolve().parent
public=root/'speechrelay-www/public/audio'
public.mkdir(exist_ok=True)
base,rate=sf.read(out/'marketing-mix.wav')
n=len(base);time=np.arange(n)/rate
rng=np.random.default_rng(223)
def noise(low,high):
    signal=rng.standard_normal((n,2))
    filtered=sosfilt(butter(3,[low,high],btype='bandpass',fs=rate,output='sos'),signal,axis=0)
    return filtered / np.sqrt(np.mean(filtered**2))
fade=np.minimum(np.minimum(time/0.25,(n/rate-time)/0.35),1).clip(0,1)[:,None]
room=noise(120,650)*0.007
for at in [0.25,3.65]:
    t=np.maximum(time-at,0)
    ring=(np.sin(2*np.pi*2100*t)+0.5*np.sin(2*np.pi*3170*t))*np.exp(-t*18)*(time>=at)
    room+=0.015*ring[:,None]*np.array([0.7,1])
wind=noise(80,850)*0.006*(0.6+0.4*np.sin(2*np.pi*0.35*time))[:,None]
water=noise(1300,7000)*0.004
backgrounds={'clean':np.zeros_like(base),'cafe':room*fade,'river':(wind+water)*fade}
generation=json.loads((out/'generation.json').read_text())
rows={r['id']:r for r in generation['utterances']}
turns=[]
for name,start in [('question',0.25),('cafe',2.35),('river',2.125)]:
    words=[t for t in rows[name]['tokens'] if any(c.isalpha() for c in t['text'])]
    turns.append({'start':round(start+words[0]['start'],4),'end':round(start+words[-1]['end'],4),'words':[round(start+w['start'],4) for w in words]})
report={};cues={}
for name,background in backgrounds.items():
    audio=base+background
    assert np.max(np.abs(audio))<1
    wav=out/f'{name}-preview.wav';sf.write(wav,audio,rate,subtype='PCM_16')
    mp3=public/f'conversation-{name}.mp3'
    subprocess.run(['ffmpeg','-hide_banner','-loglevel','error','-y','-i',str(wav),'-codec:a','libmp3lame','-b:a','80k','-map_metadata','-1',str(mp3)],check=True)
    cues[name]={'duration':len(audio)/rate,'turns':turns}
    report[name]={'bytes':mp3.stat().st_size,'duration':len(audio)/rate,'peak':float(np.max(np.abs(audio))),'speech_rms':float(np.sqrt(np.mean(base**2))),'ambience_rms':float(np.sqrt(np.mean(background**2)))}
(root/'speechrelay-www/src/lib/demo-cues.json').write_text(json.dumps(cues,indent=2)+'\n')
(out/'mix-checks.json').write_text(json.dumps(report,indent=2)+'\n')
print(json.dumps(report,indent=2))
