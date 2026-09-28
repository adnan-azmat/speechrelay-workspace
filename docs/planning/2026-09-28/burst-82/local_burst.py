"""#82 local proof: real nginx in front of two one-session echo workers.

Usage: python local_burst.py <nginx-binary> <rendered speech-relay.conf> <workdir>

The config is rendered by the ingress cloud-init's configure-nginx with
127.0.0.1 as the load balancer and two workers. Workers listen on 8000/8001
and nginx on 8080, as on the ingress VM, so run it on a node where those
ports are free (a Slurm job). Prints one JSON line per scenario.
"""

import asyncio
import json
import os
import subprocess
import sys
import time
import urllib.request

import websockets

NGINX, CONF, WORK = sys.argv[1], sys.argv[2], sys.argv[3]
PY = sys.executable
CREATE = {"type": "session.create", "mode": "mt_asr", "expected_num_speakers": 1}
WORKER = """
import uvicorn
from dicon_serve.service.app import create_app
from dicon_serve.service.config import ServiceConfig
from dicon_serve.service.engine import EchoEngine
config = ServiceConfig(max_sessions=1, max_sortformer_sessions=1, max_asr_rows=4,
                       max_asr_batch_rows=2, batch_wait_ms=1)
uvicorn.run(create_app(EchoEngine, config), host="127.0.0.1", port={port},
            ws="websockets", log_level="warning")
"""


def metrics(port):
    text = urllib.request.urlopen(f"http://127.0.0.1:{port}/metrics").read().decode()
    wanted = ("sessions_created", "session_rejections", "upstream_retry_refusals")
    out = {}
    for line in text.splitlines():
        for name in wanted:
            if not line.startswith("#") and name in line.split(" ")[0]:
                out[name] = float(line.split()[-1])
    return out


async def open_session(url):
    """Connect and create; return (socket, first frame)."""
    ws = await websockets.connect(url, subprotocols=["dicon.v1"])
    await ws.send(json.dumps(CREATE))
    return ws, json.loads(await ws.recv())


async def outcome(url):
    try:
        ws, frame = await open_session(url)
    except websockets.InvalidStatus as exc:
        return {"http": exc.response.status_code}, None
    if frame["type"] != "session.accepted":
        await ws.wait_closed()
        return {"frame": frame["type"], "code": frame.get("code"), "close": ws.close_code}, None
    return {"frame": "session.accepted"}, ws


async def scenario(name, hold_direct, burst):
    before = {p: metrics(p) for p in (8000, 8001)}
    held = [(await open_session(f"ws://127.0.0.1:{p}/v1/stream"))[0] for p in hold_direct]
    results = await asyncio.gather(*(outcome("ws://127.0.0.1:8080/v1/stream") for _ in range(burst)))
    after = {p: metrics(p) for p in (8000, 8001)}
    for ws in held + [ws for _, ws in results if ws is not None]:
        await ws.close()
    await asyncio.sleep(0.5)
    delta = {
        p: {k: after[p].get(k, 0) - before[p].get(k, 0) for k in after[p]} for p in (8000, 8001)
    }
    print(json.dumps({"scenario": name, "held_directly": hold_direct,
                      "results": [r for r, _ in results], "per_worker": delta}), flush=True)


async def main():
    procs = [subprocess.Popen([PY, "-c", WORKER.format(port=p)]) for p in (8000, 8001)]
    conf = os.path.join(WORK, "nginx.conf")
    with open(conf, "w") as f:
        f.write(f"worker_processes 4;\npid {WORK}/nginx.pid;\nerror_log {WORK}/error.log;\n"
                f"events {{}}\nhttp {{\naccess_log {WORK}/access.log;\n"
                f"client_body_temp_path {WORK}/tmp;\nproxy_temp_path {WORK}/tmp;\n"
                f"{open(CONF).read()}\n}}\n")
    for sub in ("tmp", "var/log/nginx", "var/tmp/nginx/fastcgi", "var/tmp/nginx/uwsgi",
                "var/tmp/nginx/scgi"):
        os.makedirs(f"{WORK}/{sub}", exist_ok=True)
    procs.append(subprocess.Popen([NGINX, "-p", WORK, "-c", conf, "-g", "daemon off;"]))
    try:
        # Importing torch on a cold node takes a while.
        for _ in range(600):
            try:
                metrics(8000), metrics(8001)
                urllib.request.urlopen("http://127.0.0.1:8080/health")
                break
            except OSError:
                time.sleep(0.5)
        else:
            raise SystemExit("workers or nginx did not start")
        # One worker is taken behind nginx's back: nginx sees two idle workers.
        for i in range(3):
            await scenario(f"one_worker_full_{i}", [8000], 1)
        # Both free, two clients at once: both admitted, one per worker.
        for i in range(20):
            await scenario(f"burst_two_{i}", [], 2)
        # Both full: the client still gets the overload frame and 1013.
        await scenario("both_full", [8000, 8001], 1)
        # /ready and plain routes still answer while both are full.
        held = [(await open_session(f"ws://127.0.0.1:{p}/v1/stream"))[0] for p in (8000, 8001)]
        await outcome("ws://127.0.0.1:8080/v1/stream")
        status = urllib.request.urlopen("http://127.0.0.1:8080/ready").status
        print(json.dumps({"scenario": "ready_while_full", "http": status}), flush=True)
        for ws in held:
            await ws.close()
    finally:
        for p in procs:
            p.terminate()


asyncio.run(main())
