"""Offline parser and rewrite compatibility; imports only the vendored verifier."""
import asyncio
import importlib.util
import json
from pathlib import Path
import sys
import tempfile

root = Path(__file__).resolve().parents[4]
spec = importlib.util.spec_from_file_location("verifier", root / "speechrelay-control/interop/dicon_serve_keystore.py")
module = importlib.util.module_from_spec(spec)
sys.modules[spec.name] = module
spec.loader.exec_module(module)

async def main():
    stamp = "2026-09-22T00:00:00.000000+00:00"
    key = "a" * 16
    partial = {"PartitionKey": "apikey", "RowKey": key, "revoked_at": stamp}
    try:
        module._decode(partial)
    except KeyError:
        pass
    else:
        raise AssertionError("Partial tombstone unexpectedly decoded")
    full = dict(key_id=key, label="", created_at=stamp, revoked_at=stamp,
                last_used_at=None, quota_audio_seconds=0, consumed_audio_seconds=0,
                expires_at=stamp, scopes="", project_id=None,
                salt="00" * 16, digest="00" * 32)
    with tempfile.TemporaryDirectory() as directory:
        path = Path(directory) / "records.json"
        path.write_text(json.dumps([full]))
        store = module.FileKeyStore(path, cache_seconds=0, track_last_used=False)
        assert await store.verify("srk_" + key + "_" + "b" * 32) is None
        await store.add_consumption(key, 3)
        rows = json.loads(path.read_text())
        assert module._unstamp(rows[0]["revoked_at"]) == module._unstamp(stamp)
        assert rows[0]["consumed_audio_seconds"] == 3
        assert (await store.list_keys())[0].revoked_at is not None
        await store.aclose()
    print("PASS: partial rejected; complete tombstone denies, lists, and survives worker consumption rewrite")

asyncio.run(main())
