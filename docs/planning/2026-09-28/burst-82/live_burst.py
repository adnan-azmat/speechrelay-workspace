"""#82 live check: bursts of two simultaneous connects through the public ingress.

Usage: DICON_BEARER=<token> python live_burst.py <rounds> [url]
Each round opens two sockets at once, creates a session on each, records the
first frame, then closes both and waits for the workers to release them. With
both workers free, both must be admitted (one per worker, which the per-worker
metrics read on the VM show). Never prints the token.
"""

import asyncio
import json
import os
import sys

import websockets

TOKEN = os.environ["DICON_BEARER"]
ROUNDS = int(sys.argv[1])
URL = sys.argv[2] if len(sys.argv) > 2 else "wss://api.speechrelay.online/v1/stream"
CREATE = {"type": "session.create", "mode": "mt_asr", "expected_num_speakers": 8}


async def one():
    try:
        ws = await websockets.connect(URL, subprotocols=["dicon.v1", f"bearer.{TOKEN}"])
    except websockets.InvalidStatus as exc:
        return {"http": exc.response.status_code}
    try:
        await ws.send(json.dumps(CREATE))
        frame = json.loads(await asyncio.wait_for(ws.recv(), 30))
        out = {"frame": frame["type"]}
        if frame["type"] != "session.accepted":
            out["code"] = frame.get("code")
            await ws.wait_closed()
            out["close"] = ws.close_code
        return out
    finally:
        await ws.close()


async def main():
    tally = {}
    for i in range(ROUNDS):
        results = await asyncio.gather(one(), one())
        print(json.dumps({"round": i, "results": results}), flush=True)
        for r in results:
            key = r.get("frame") or f"http {r.get('http')}"
            tally[key] = tally.get(key, 0) + 1
        # A closed session is released by the worker within a moment.
        await asyncio.sleep(3)
    print(json.dumps({"tally": tally}), flush=True)


asyncio.run(main())
