import asyncio
import json
import sys
import tempfile
from collections import OrderedDict
from datetime import datetime, timezone
from pathlib import Path

import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parents[5] / 'dicon_serve'))
from dicon_serve.service.content_reap import expired, reap_once, reap_spool
from dicon_serve.service.content_ship import session_blob_prefix, ship_once
from dicon_serve.service.engine import EchoEngine
from dicon_serve.service.protocol import Mode
from dicon_serve.service.scheduler import Scheduler
from dicon_serve.service.session import Session, SessionState

now = datetime(2026, 10, 4, tzinfo=timezone.utc)
manifest = {'session_id': 'test', 'key_id': 'synthetic-key', 'project_id': 'synthetic-project', 'surface': 'api', 'sample_rate': 16000, 'ended_utc': '2026-09-01T00:00:00Z', 'retention_seconds': 604800}

class Uploader:
    def __init__(self): self.calls = []
    def put(self, name, data): self.calls.append(name)

with tempfile.TemporaryDirectory() as td:
    p = Path(td) / 'test'
    p.mkdir()
    (p / 'manifest.json').write_text(json.dumps(manifest))
    (p / 'audio.pcm').write_bytes(b'\x00\x00')
    (p / 'transcript.jsonl').write_bytes(b'')
    print('C2 expired_manifest=', expired(manifest, now), 'reaped_completed=', reap_spool(td, now, 1), 'still_present=', p.exists())
    uploader = Uploader()
    result = ship_once(td, uploader, prefix='content/v1', now=now, hostname='test', pid=1)
    print('C2 expired_upload_calls=', len(uploader.calls), 'shipped=', result.shipped)

m = dict(manifest, ended_utc='2026-10-01T00:00:00Z', retention_seconds=7776000)
b = session_blob_prefix('content/v1', m)
class Store:
    def __init__(self):
        self.objects = {b + '/manifest.json': json.dumps(m).encode(), b + '/transcript.jsonl': b'{}', b + '/audio.wav': b'audio'}
        self.fail = True
    def list(self, prefix, marker=None): return [n for n in self.objects if n.startswith(prefix)], None
    def get(self, name): return self.objects[name]
    def delete(self, name):
        if name.endswith('/transcript.jsonl') and self.fail:
            self.fail = False
            raise OSError('synthetic outage')
        self.objects.pop(name, None)
store = Store()
r1 = reap_once(store, store, prefix='content/v1', now=now, project_id='synthetic-project', session_id='test')
r2 = reap_once(store, store, prefix='content/v1', now=now, project_id='synthetic-project', session_id='test')
print('C3 first_failed=', r1.failed, 'second_scanned=', r2.scanned, 'remaining_leaves=', sorted(n.rsplit('/', 1)[1] for n in store.objects))

async def accounting():
    scheduler = Scheduler(EchoEngine)
    scheduler._loop = asyncio.get_running_loop()
    records = []
    class Journal:
        def emit(self, session, **kw): records.append(session.processed_audio_samples)
    scheduler._usage_journal = Journal()
    session = Session('test', 'request', Mode.MT, 'auto', state=SessionState.STREAMING, audio_samples=32000, queued_audio_samples=16000)
    engine = EchoEngine()
    engine.open(session)
    print('C1 before_cancel_processed=', session.processed_audio_samples)
    scheduler._cancel(OrderedDict(test=session), engine, 'test', 'client cancellation')
    print('C1 after_cancel_processed=', session.processed_audio_samples, 'terminal_record_processed=', records[-1])
    class Broken(EchoEngine):
        def process(self, work): raise RuntimeError('failure before consuming input')
    engine = Broken()
    session = Session('failure', 'request', Mode.MT, 'auto', state=SessionState.STREAMING, audio_samples=16000, queued_audio_samples=16000)
    engine.open(session)
    try:
        scheduler._process_audio(OrderedDict(failure=session), engine, OrderedDict(failure=[np.zeros(16000, dtype=np.float32)]), set(), {})
    except RuntimeError:
        pass
    print('C1 failed_batch_processed_samples=', session.processed_audio_samples, 'terminal_record_processed=', records[-1])
asyncio.run(accounting())
from unittest.mock import patch
from dicon_serve.service.server import build_app_from_env
with patch.dict('os.environ', {'DICON_PREQUANT_ARTIFACT': '/synthetic/se_dicon_int8', 'DICON_SORTFORMER_NEMO': '/synthetic/sortformer.nemo', 'DICON_THREADS': '16'}, clear=True):
    try:
        build_app_from_env()
    except Exception as exc:
        print('C4 ' + type(exc).__name__ + ': ' + str(exc))
