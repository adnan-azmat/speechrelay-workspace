"""Mix the selected café ambience with staggered, substantially overlapping replies."""
import json
import subprocess
from pathlib import Path
import numpy as np
import soundfile as sf
from scipy.signal import butter, sosfilt
root = Path(__file__).resolve().parents[4]
out = Path(__file__).resolve().parent
rows = {r['id']: r for r in json.loads((out/'generation.json').read_text())['utterances']}
rate = 24000
cues, report = {}, {}
for variant, last in [('marketing', 'river'), ('playground', 'river-playground')]:
    names = ['question', 'cafe', last]
    # Jon has a clear lead-in, followed by shared speech and a clear final reply.
    starts = [0.25, 2.35, 3.125 - rows[last]['tokens'][0]['start']]
    duration = max(start + rows[name]['seconds'] for name, start in zip(names, starts)) + 0.35
    n = round(duration * rate)
    speech = np.zeros((n, 2))
    turns = []
    for name, start, gains, count in zip(names, starts, [(0.65,0.65),(0.72,0.44),(0.44,0.72)], [4,6,7]):
        voice, sr = sf.read(out/f'{name}.wav')
        assert sr == rate
        at = round(start * rate)
        speech[at:at+len(voice)] += voice[:, None] * np.array(gains)
        words = [t for t in rows[name]['tokens'] if any(c.isalpha() for c in t['text'])]
        assert len(words) == count
        turns.append({'start':round(start+words[0]['start'],4), 'end':round(start+words[-1]['end'],4), 'words':[round(start+w['start'],4) for w in words]})
    rng = np.random.default_rng(223)
    room = sosfilt(butter(3, [120,650], btype='bandpass', fs=rate, output='sos'), rng.standard_normal((n,2)), axis=0)
    room *= 0.007 / np.sqrt(np.mean(room**2))
    time = np.arange(n)/rate
    for at in [0.25, duration-0.65]:
        t = np.maximum(time-at, 0)
        ring = (np.sin(2*np.pi*2100*t)+0.5*np.sin(2*np.pi*3170*t))*np.exp(-t*18)*(time>=at)
        room += 0.015*ring[:,None]*np.array([0.7,1])
    room *= np.minimum(np.minimum(time/0.25, (duration-time)/0.35),1).clip(0,1)[:,None]
    mixed = speech + room
    assert np.max(np.abs(mixed)) < 1
    wav = out/f'{variant}.wav'
    sf.write(wav, mixed, rate, subtype='PCM_16')
    repo = 'speechrelay-www' if variant == 'marketing' else 'speechrelay-play'
    public = root/repo/'public/audio'
    public.mkdir(parents=True,exist_ok=True)
    mp3 = public/f'conversation-cafe-{variant}.mp3'
    subprocess.run(['ffmpeg','-hide_banner','-loglevel','error','-y','-i',str(wav),'-codec:a','libmp3lame','-b:a','80k','-map_metadata','-1',str(mp3)],check=True)
    overlap = turns[1]['end']-turns[2]['start']
    assert turns[1]['start'] < turns[2]['start'] < turns[1]['end'] < turns[2]['end']
    assert overlap > (turns[1]['end']-turns[1]['start'])/2
    cues[variant] = {'duration':round(n/rate,4),'turns':turns}
    report[variant] = {'bytes':mp3.stat().st_size,'duration':n/rate,'overlap':overlap,'peak':float(np.max(np.abs(mixed))),'speech_rms':float(np.sqrt(np.mean(speech**2))),'ambience_rms':float(np.sqrt(np.mean(room**2)))}
(root/'speechrelay-www/src/design/transcript-cues.json').write_text(json.dumps(cues,indent=2)+'\n')
(out/'mix-checks.json').write_text(json.dumps(report,indent=2)+'\n')
print(json.dumps(report,indent=2))
