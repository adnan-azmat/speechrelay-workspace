// #246 and #245 live checks after the rollout (session 9, 2026-09-25).
//
//   STATE_DIR=<private dir> node window.mjs <out-dir> <step> [clip.wav]
// step:
//   login       sign in (USER_KIND=default: the exempt #238 user; otherwise the
//               limited user); the session cookies go to STATE_DIR only.
//   pair        #246: one limited-user token on two sockets, the second opened
//               2 s after the first. The second must be refused before audio;
//               the first streams on to its grace cutoff.
//   record      one 30 s recorded session; its id goes to <out-dir>.
//   soak-token  writes one playground token for the soak client to
//               STATE_DIR/soak-token (mode 600); prints only the status.
// Never prints the test-login secret or tokens. Adapted from
// ../allowance-244/allowance.mjs.
import { chmodSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { createRequire } from "node:module";
const require = createRequire("/home3/adnan/repos/SpeechRelay/speechrelay-play/package.json");
const { request } = require("@playwright/test");

const APP = "https://app.speechrelay.online";
const PLAY = "https://play.speechrelay.online";
const WS = "wss://api.speechrelay.online";
const [outDir, step, wav] = process.argv.slice(2);
mkdirSync(outDir, { recursive: true });
const kind = process.env.USER_KIND === "default" ? "exempt" : "limited";
const state = `${process.env.STATE_DIR}/${kind}-state.json`;
const log = (k, v) => console.log(new Date().toISOString(), k, JSON.stringify(v));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const api = () => request.newContext({ storageState: state, extraHTTPHeaders: { Origin: PLAY } });

async function token(ctx) {
  const r = await ctx.post(`${APP}/api/playground/token`);
  const b = await r.json();
  log("token", { status: r.status(), store_content: b.store_content, retention_seconds: b.retention_seconds, error: b.error?.code, retry_after: r.headers()["retry-after"] });
  return b;
}

// 16 kHz mono PCM16 from a WAV file's data chunk.
function pcm(path) {
  const buf = readFileSync(path);
  let at = 12;
  while (at < buf.length) {
    const id = buf.toString("ascii", at, at + 4);
    const size = buf.readUInt32LE(at + 4);
    if (id === "fmt ") {
      const [format, channels, rate, bits] = [buf.readUInt16LE(at + 8), buf.readUInt16LE(at + 10), buf.readUInt32LE(at + 12), buf.readUInt16LE(at + 22)];
      if (format !== 1 || channels !== 1 || rate !== 16000 || bits !== 16) throw new Error(`need PCM16 mono 16 kHz, got ${format}/${channels}/${rate}/${bits}`);
    }
    if (id === "data") return buf.subarray(at + 8, at + 8 + size);
    at += 8 + size + (size % 2);
  }
  throw new Error("no data chunk");
}

// Opens a session and streams `audio` (looped) in 0.1 s frames at real time
// until the server closes it or `maxSeconds` of audio has been sent.
function stream(name, tok, grant, audio, maxSeconds) {
  return new Promise((resolve) => {
    const out = { name, events: [], sentSeconds: 0, sessionId: null, close: null };
    const ws = new WebSocket(`${WS}/v1/stream`, ["dicon.v1", `bearer.${tok}`]);
    ws.binaryType = "arraybuffer";
    let timer = null;
    ws.onopen = () => ws.send(JSON.stringify({
      type: "session.create", protocol_version: "1.0", mode: "mt_asr", expected_num_speakers: 2,
      ...(grant.store_content ? { store_content: true, retention_seconds: grant.retention_seconds } : {}),
    }));
    ws.onmessage = (m) => {
      if (typeof m.data !== "string") return;
      const e = JSON.parse(m.data);
      if (["transcript.partial", "transcript.final", "speaker.update"].includes(e.type)) return;
      out.events.push({ at: out.sentSeconds, type: e.type, state: e.state, code: e.code, reason: e.reason, message: e.message, quota_audio_seconds: e.quota_audio_seconds, consumed_audio_seconds: e.consumed_audio_seconds, grace_audio_seconds: e.grace_audio_seconds, audio_seconds: e.audio_seconds });
      if (e.type === "session.accepted") {
        out.sessionId = e.session_id;
        ws.send(JSON.stringify({ type: "stream.start" }));
        const frame = 3200;
        const started = Date.now();
        let offset = 0;
        const tick = () => {
          if (ws.readyState !== WebSocket.OPEN) return;
          const due = Math.floor((Date.now() - started) / 100) + 1;
          while (out.sentSeconds * 10 < due && out.sentSeconds < maxSeconds) {
            if (offset + frame > audio.length) offset = 0;
            ws.send(audio.subarray(offset, offset + frame));
            offset += frame;
            out.sentSeconds = Math.round((out.sentSeconds + 0.1) * 10) / 10;
          }
          if (out.sentSeconds >= maxSeconds) { ws.send(JSON.stringify({ type: "stream.end" })); return; }
          timer = setTimeout(tick, 50);
        };
        tick();
      }
    };
    ws.onclose = (c) => {
      clearTimeout(timer);
      out.close = { code: c.code, reason: c.reason };
      log(`${name}-done`, out);
      resolve(out);
    };
  });
}

if (step === "login") {
  const secret = readFileSync(`${homedir()}/.config/speechrelay/test-login-secret`, "utf8").trim();
  const ctx = await request.newContext({ extraHTTPHeaders: { Origin: APP, Authorization: `Bearer ${secret}` } });
  const r = await ctx.post(`${APP}/api/test-login${kind === "exempt" ? "" : "?user=limited"}`);
  log("test-login", { kind, status: r.status() });
  await ctx.storageState({ path: state });
  chmodSync(state, 0o600);
  const a = await (await api()).get(`${APP}/api/playground/account`);
  log("account", await a.json());
}

if (step === "pair") {
  const audio = pcm(wav);
  const grant = await token(await api());
  // The grant is 300 s and the worker cuts at 1.25 x; 420 s is past both.
  const runs = await Promise.all([
    stream("P1", grant.token, grant, audio, 420),
    (async () => { await sleep(2000); return stream("P2", grant.token, grant, audio, 30); })(),
  ]);
  writeFileSync(`${outDir}/pair.json`, JSON.stringify(runs, null, 1));
}

if (step === "soak-token") {
  const grant = await token(await api());
  const path = `${process.env.STATE_DIR}/soak-token`;
  writeFileSync(path, grant.token ?? "", { mode: 0o600 });
  log("soak-token-written", { ok: typeof grant.token === "string" });
}

// A 30 s recorded session, so a second account can try to open it (#130's
// live cross-account check). Prints the session id, which is not a secret.
if (step === "record") {
  const grant = await token(await api());
  const run = await stream("R", grant.token, grant, pcm(wav), 30);
  writeFileSync(`${outDir}/record-${kind}.json`, JSON.stringify({ sessionId: run.sessionId, store_content: grant.store_content }));
}

// #93/#130: another account asks for this session by id. Each answer is
// compared with the same request for an id nobody has; run as the owner of the
// session first, so the refusal is not about an id that does not exist.
if (step === "cross") {
  const id = process.argv[4];
  const unknown = "0".repeat(32);
  const ctx = await request.newContext({ storageState: state, extraHTTPHeaders: { Origin: APP }, maxRedirects: 0 });
  const paths = (sid) => [`/api/sessions/${sid}`, `/api/sessions/${sid}/download?format=json`, `/api/sessions/${sid}/download?format=audio`, `/dashboard/sessions/${sid}`];
  const read = async (path) => {
    const r = await ctx.get(`${APP}${path}`, { maxRedirects: 0 });
    const body = await r.text();
    return { status: r.status(), location: r.headers()["location"] ?? null, length: body.length, body: path.startsWith("/api") ? body.slice(0, 300) : undefined };
  };
  const target = paths(id), control = paths(unknown);
  for (let i = 0; i < target.length; i++) {
    const [a, b] = [await read(target[i]), await read(control[i])];
    // A dashboard page carries the id it was asked for, so compare its length
    // with the id's text removed.
    const same = a.status === b.status && a.location?.replace(id, "") === b.location?.replace(unknown, "") &&
      (a.body === undefined ? true : a.body.replaceAll(id, "") === b.body.replaceAll(unknown, ""));
    log("cross", { kind, path: target[i].replace(id, "<id>"), target: { status: a.status, length: a.length }, unknown: { status: b.status, length: b.length }, identical: same });
  }
}
