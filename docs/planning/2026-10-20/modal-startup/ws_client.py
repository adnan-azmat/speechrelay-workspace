"""Pace benchmark PCM over real TLS WebSockets; never write the auth token."""
import argparse
import asyncio
import hashlib
import json
import time
import subprocess
from pathlib import Path

import modal
import numpy as np
import soundfile as sf
import websockets

parser = argparse.ArgumentParser()
parser.add_argument('--force-cold', action='store_true')
parser.add_argument('--repeats', type=int, default=2)
args = parser.parse_args()
root = Path(__file__).parent
report = {'trials': [], 'client_location': 'Singapore cluster', 'status': 'running'}
out = root / f'results-websocket-{int(time.time())}.json'


def save():
    out.write_text(json.dumps(report, indent=2) + '\n')


async def main():
    url = 'wss://adnanazmat42--speechrelay-startup-20261020-ws-l4-web.us-east.modal.run'
    token = Path('/tmp/speechrelay-modal-startup-auth').read_text()
    audio, rate = sf.read('/home3/adnan/data/TS_ASR/long_session_245/clip/mix_2spk_120s.wav', dtype='float32')
    assert rate == 16000
    if args.force_cold:
        containers = json.loads(subprocess.check_output(['modal','container','list','--json'], text=True))
        stopped = set()
        for c in containers:
            if c.get('App Name') == 'speechrelay-startup-20261020-ws':
                subprocess.run(['modal','container','stop',c['Container ID']], check=True, timeout=60)
                stopped.add(c['Container ID'])
        deadline = time.monotonic() + 60
        while stopped:
            current = json.loads(subprocess.check_output(['modal','container','list','--json'], text=True))
            if not stopped.intersection(c['Container ID'] for c in current):
                break
            if time.monotonic() > deadline:
                raise TimeoutError('worker removal not confirmed')
            await asyncio.sleep(1)
        report['verified_cold'] = True
        save()
    for i in range(args.repeats):
        start = time.perf_counter()
        start_utc = time.time()
        row = {'round': i, 'start_utc_s': start_utc, 'partial_lag_s': [], 'words': [], 'completed': 0}
        report['trials'].append(row)
        save()
        async with websockets.connect(url, additional_headers={'Authorization': 'Bearer ' + token},
                                      open_timeout=360, ping_timeout=120, max_size=2**20) as ws:
            row['handshake_s'] = time.perf_counter() - start
            ready = json.loads(await ws.recv())
            assert ready['kind'] == 'ready'
            row['ready_s'] = time.perf_counter() - start
            row['ready'] = ready
            save()
            print('WS ready', i, round(row['ready_s'], 3), flush=True)
            stream_start = time.perf_counter()

            async def send_audio():
                for begin in range(0, len(audio), 5120):
                    end = min(begin + 5120, len(audio))
                    await asyncio.sleep(max(0, end / rate - (time.perf_counter() - stream_start)))
                    packet = bytes([int(end == len(audio))]) + audio[begin:end].astype('<f4').tobytes()
                    await ws.send(packet)

            async def receive_events():
                async for packet in ws:
                    event = json.loads(packet)
                    elapsed = time.perf_counter() - stream_start
                    if event['kind'] == 'partial':
                        row.setdefault('first_partial_s', elapsed)
                        row['partial_lag_s'].append(elapsed - event['audio_end_s'])
                        row['words'].extend(event['appended'])
                    elif event['kind'] == 'completed':
                        row['completed'] += 1

            await asyncio.gather(send_audio(), receive_events())
            row['stream_wall_s'] = time.perf_counter() - stream_start
        assert row['completed'] == 1
        row['word_count'] = len(row['words'])
        row['transcript_sha256'] = hashlib.sha256(' '.join(row.pop('words')).encode()).hexdigest()
        row['partial_lag_summary_s'] = {f'p{p}': float(np.percentile(row['partial_lag_s'], p)) for p in [50,95,99]}
        save()
        print('WS completed', i, row['word_count'], row['partial_lag_summary_s'], flush=True)
    try:
        async with websockets.connect(url, open_timeout=30):
            raise AssertionError('unauthenticated connection accepted')
    except websockets.exceptions.InvalidStatus as exc:
        report['unauthenticated_http_status'] = exc.response.status_code
        assert exc.response.status_code == 403
    report['status'] = 'passed'

try:
    asyncio.run(main())
except BaseException as exc:
    report['status'] = 'failed'
    report['failure_type'] = type(exc).__name__
    raise
finally:
    save()
    print('Evidence:', out, flush=True)
