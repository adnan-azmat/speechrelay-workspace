"""Authenticated single-session research transport, not the production protocol."""
import hmac
import json
import os
import time
import uuid


def websocket_app(owner):
    async def app(scope, receive, send):
        headers = dict(scope.get("headers", []))
        expected = ("Bearer " + os.environ["EXPERIMENT_AUTH"]).encode()
        if scope["type"] != "websocket":
            await send({"type": "http.response.start", "status": 404})
            await send({"type": "http.response.body", "body": b""})
            return
        if not hmac.compare_digest(headers.get(b"authorization", b""), expected):
            await send({"type": "websocket.close", "code": 1008})
            return
        import numpy as np
        import torch
        from dicon_serve.service.engine import AudioWork
        from dicon_serve.service.protocol import Mode
        from dicon_serve.service.session import Session
        from engine_probe import info

        async def emit(value):
            await send({"type": "websocket.send", "text": json.dumps(value)})

        await receive()
        await send({"type": "websocket.accept"})
        sid = uuid.uuid4().hex
        owner.engine.open(Session(sid, sid, Mode.MT, 8))
        await emit({"kind": "ready", **info(owner)})
        total = 0
        while True:
            msg = await receive()
            if msg["type"] == "websocket.disconnect":
                break
            packet = msg.get("bytes")
            if not packet or len(packet) > 1 + 5120 * 4 or (len(packet) - 1) % 4:
                await send({"type": "websocket.close", "code": 1008})
                break
            final = packet[0] == 1
            audio = np.frombuffer(packet[1:], dtype="<f4").copy()
            total += len(audio)
            if total > 120 * 16000:
                await send({"type": "websocket.close", "code": 1008})
                break
            with torch.inference_mode():
                events = owner.engine.process([AudioWork(sid, audio, final=final)])
            torch.cuda.synchronize()
            for event in events.get(sid, []):
                if event.kind == "partial":
                    await emit({"kind": "partial", "appended": event.payload["appended"],
                                "audio_end_s": event.payload["audio_end_s"], "server_utc_s": time.time()})
                elif event.kind == "completed":
                    await emit({"kind": "completed", "server_utc_s": time.time()})
            if final:
                await send({"type": "websocket.close", "code": 1000})
                break
    return app
