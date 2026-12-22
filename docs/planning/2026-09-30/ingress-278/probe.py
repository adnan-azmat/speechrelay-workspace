"""#278: time what a user sees while a worker restarts behind the ingress.

Every second a public GET /ready (its own thread, up to 90 s), and every
5 seconds a public /v1/stream connect with `session.create`, timed to the
first answer (`session.accepted` or a refusal), then closed with no audio.
One JSON line per request; a summary line at the end. The token is read from
DICON_BEARER and never written.

    DICON_BEARER=... python probe.py --seconds 150 --out probe.jsonl
"""

import argparse
import asyncio
import json
import os
import threading
import time
import urllib.error
import urllib.request
from datetime import datetime, timezone

from websockets.asyncio.client import connect

p = argparse.ArgumentParser()
p.add_argument("--seconds", type=float, required=True)
p.add_argument("--out", required=True)
p.add_argument("--base", default="api.speechrelay.online")
a = p.parse_args()
token = os.environ["DICON_BEARER"]
lock = threading.Lock()
rows = []
out = open(a.out, "w")


def now():
    return datetime.now(timezone.utc).strftime("%H:%M:%S.%f")[:-3] + "Z"


def record(row):
    with lock:
        rows.append(row)
        out.write(json.dumps(row) + "\n")
        out.flush()


def ready():
    sent, t0 = now(), time.monotonic()
    try:
        # Cloudflare answers Python's default user agent with 403 at the edge.
        request = urllib.request.Request(f"https://{a.base}/ready", headers={"User-Agent": "curl/8.9.1"})
        with urllib.request.urlopen(request, timeout=90) as response:
            code = response.status
    except urllib.error.HTTPError as exc:
        code = exc.code
    except Exception as exc:
        code = type(exc).__name__
    record({"kind": "ready", "sent": sent, "code": code, "s": round(time.monotonic() - t0, 3)})


async def stream():
    sent, t0 = now(), time.monotonic()
    try:
        async with connect(f"wss://{a.base}/v1/stream", subprotocols=["dicon.v1", f"bearer.{token}"],
                           open_timeout=90, ping_interval=None, proxy=None) as ws:
            opened = time.monotonic() - t0
            await ws.send(json.dumps({"type": "session.create", "mode": "mt_asr", "expected_num_speakers": 2}))
            first = json.loads(await asyncio.wait_for(ws.recv(), 90))
            answer = first.get("type")
            if answer != "session.accepted":
                error = first.get("error") if isinstance(first.get("error"), dict) else {}
                answer = f"{answer}:{first.get('code', error.get('code'))}"
    except Exception as exc:
        opened, answer = None, type(exc).__name__
    record({"kind": "stream", "sent": sent, "answer": answer,
            "open_s": None if opened is None else round(opened, 3), "s": round(time.monotonic() - t0, 3)})


async def main():
    tasks, start = [], time.monotonic()
    tick = 0
    while time.monotonic() - start < a.seconds:
        threading.Thread(target=ready, daemon=True).start()
        if tick % 5 == 0:
            tasks.append(asyncio.create_task(stream()))
        tick += 1
        await asyncio.sleep(1)
    await asyncio.gather(*tasks)
    await asyncio.sleep(95)  # let the slowest /ready thread finish


asyncio.run(main())
with lock:
    summary = {"kind": "summary"}
    for kind in ("ready", "stream"):
        times = sorted(r["s"] for r in rows if r["kind"] == kind)
        summary[kind] = {"n": len(times), "max_s": times[-1] if times else None,
                         "over_3s": sum(t > 3 for t in times)}
    out.write(json.dumps(summary) + "\n")
print(json.dumps(summary))
