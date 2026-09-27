docker rm -f port8001-forward >/dev/null 2>&1
docker run -d --name port8001-forward --network host --read-only --entrypoint python dicon-heat4-demo:24fe04c -c '
import asyncio
async def pipe(r, w):
    try:
        while data := await r.read(65536):
            w.write(data); await w.drain()
    except Exception: pass
    finally:
        w.close()
async def handle(r1, w1):
    try: r2, w2 = await asyncio.open_connection("127.0.0.1", 8000)
    except Exception: w1.close(); return
    await asyncio.gather(pipe(r1, w2), pipe(r2, w1))
async def main():
    server = await asyncio.start_server(handle, "0.0.0.0", 8001)
    async with server: await server.serve_forever()
asyncio.run(main())' >/dev/null
sleep 3; docker ps --format '{{.Names}} {{.Status}}'
curl -s -o /dev/null -w "8001 ready via forwarder %{http_code}\n" http://127.0.0.1:8001/ready
