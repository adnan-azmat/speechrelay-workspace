"""Model-free selector and file-fence checks. Writes only to a scratch directory."""
import asyncio
import hashlib
import json
import sys
from pathlib import Path
from unittest.mock import patch
import numpy as np
sys.path.insert(0, '/tmp/astra-review-20260927/core')
from dicon_serve.service.speaker import SpeakerCountSelector
from dicon_serve.service.keystore import FileKeyStore

probs = np.zeros((13, 8), dtype=np.float32)
probs[:, 7] = 1
selector = SpeakerCountSelector(2, n_slots=8, max_speakers=4)
print('two-speaker session selected slots:', selector.update(probs))

async def main():
    path = Path('/tmp/astra-review-20260927/fence-public-issue.json')
    key_id = 'f' * 16
    path.write_text(json.dumps([{'key_id': key_id, 'revoked_at': '2026-09-26T09:30:00.000000+00:00'}]))
    store = FileKeyStore(path, track_last_used=False)
    # Force the otherwise extremely unlikely random-ID collision; never print the token.
    with patch('dicon_serve.service.keystore.secrets.choice', side_effect=list(key_id + 'a' * 32)):
        issued = await store.issue(label='synthetic fence collision')
    print('file store accepts token at fenced id:', await store.verify(issued.token) is not None)
    print('file rows at same id:', len(json.loads(path.read_text())))

asyncio.run(main())
