// Evaluate the exact displayed snippets with synthetic PCM/WAV and fake transport.
const vm = require("node:vm"),
  fs = require("node:fs"),
  path = require("node:path");
const root = path.resolve(__dirname, "../../../..");
function source(file, name) {
  return vm.runInNewContext(
    fs
      .readFileSync(root + "/speechrelay-docs/src/lib/examples/" + file, "utf8")
      .replace("export const " + name + " =", "globalThis.source ="),
  );
}
async function client(chunks) {
  const sockets = [];
  class Socket {
    constructor() {
      this.handlers = {};
      this.sent = [];
      sockets.push(this);
    }
    addEventListener(t, f) {
      this.handlers[t] = f;
    }
    removeEventListener(t) {
      delete this.handlers[t];
    }
    send(v) {
      this.sent.push(v);
    }
    close() {}
    emit(t, data) {
      this.handlers[t]?.({ data: JSON.stringify(data) });
    }
  }
  const context = {
    WebSocket: Socket,
    Int16Array,
    ArrayBuffer,
    DataView,
    Map,
    Promise,
    Error,
    TypeError,
    setTimeout: () => 1,
    clearTimeout: () => {},
  };
  vm.createContext(context);
  vm.runInContext(
    source("quickstart-client.ts", "QUICKSTART_CLIENT_SOURCE"),
    context,
  );
  const result = context.transcribePcm(
    "wss://fixture.invalid/v1/stream",
    "FIXTURE_TOKEN",
    chunks,
  );
  const socket = sockets[0];
  socket.emit("open");
  socket.emit("message", { type: "session.accepted" });
  for (let i = 0; i < 25; i++) await Promise.resolve();
  const sizes = socket.sent
    .filter((x) => typeof x !== "string")
    .map((x) => x.byteLength);
  socket.emit("message", {
    type: "session.completed",
    reason: "end_of_stream",
  });
  await result;
  return {
    binarySizes: sizes,
    binaryBytes: sizes.reduce((a, b) => a + b, 0),
    sentBeforeAnyTimer: true,
    streamEndSent: socket.sent
      .filter((x) => typeof x === "string")
      .map((x) => JSON.parse(x))
      .some((x) => x.type === "stream.end"),
  };
}
function wavProbe() {
  const wav = Buffer.alloc(44 + 320000);
  wav.write("RIFF");
  wav.writeUInt32LE(wav.length - 8, 4);
  wav.write("WAVE", 8);
  wav.write("fmt ", 12);
  wav.writeUInt32LE(16, 16);
  wav.writeUInt16LE(1, 20);
  wav.writeUInt16LE(1, 22);
  wav.writeUInt32LE(16000, 24);
  wav.writeUInt32LE(32000, 28);
  wav.writeUInt16LE(2, 32);
  wav.writeUInt16LE(16, 34);
  wav.write("data", 36);
  wav.writeUInt32LE(320000, 40);
  const sockets = [],
    timers = new Map(),
    logs = [];
  let cleared = 0;
  class Socket {
    constructor() {
      this.sent = [];
      this.closed = false;
      sockets.push(this);
    }
    send(v) {
      this.sent.push({
        binary: typeof v !== "string",
        bytes: v.byteLength,
        afterClose: this.closed,
      });
    }
    close() {
      this.closed = true;
    }
  }
  let script = source("quickstart-wav.ts", "QUICKSTART_WAV_SOURCE").replace(
    'import { readFileSync } from "node:fs";',
    "const readFileSync=globalThis.readFileSync;",
  );
  const context = {
    readFileSync: () => wav,
    process: {
      env: {
        SPEECHRELAY_URL: "wss://fixture.invalid/v1/stream",
        SPEECHRELAY_KEY: "FIXTURE_TOKEN",
      },
      argv: ["node", "fixture", "fixture.wav"],
      exitCode: undefined,
    },
    WebSocket: Socket,
    setInterval: (f) => {
      timers.set(1, f);
      return 1;
    },
    clearInterval: (id) => {
      cleared++;
      timers.delete(id);
    },
    console: { log: () => {}, error: (s) => logs.push(s) },
  };
  vm.runInNewContext(script, context);
  const s = sockets[0];
  s.onopen();
  s.onmessage({ data: JSON.stringify({ type: "session.accepted" }) });
  s.closed = true;
  s.onclose({ code: 1006 });
  const afterClose = {
    activeIntervals: timers.size,
    cleared,
    exitCode: context.process.exitCode ?? null,
  };
  timers.get(1)?.();
  return {
    afterClose,
    sendsAfterClose: s.sent.filter((x) => x.afterClose),
    logs,
  };
}
(async () => {
  const results = {
    oversized: await client([new Int16Array(160000)]),
    buffered: await client(
      Array.from({ length: 10 }, () => new Int16Array(16000)),
    ),
    wavClose: wavProbe(),
  };
  fs.writeFileSync(
    __dirname + "/example-results.json",
    JSON.stringify(results, null, 2) + "\n",
  );
  console.log(JSON.stringify(results, null, 2));
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
