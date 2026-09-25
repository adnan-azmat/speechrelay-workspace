// #244 / #243 live checks as the non-exempt test user (test-login-limited).
//
//   node allowance.mjs <out-dir> <step> [clip.wav]
// step:
//   login    sign in as the limited user (?user=limited); save the session.
//   quota    A: one token streams speech until the worker cuts it, then is
//            replayed. B: one token opened on two sockets at once (concurrent
//            replay), both streamed, then replayed again. Records every
//            quota.warning, error and close.
//   history  polls GET /api/sessions for the recorded session ids and logs
//            each request's sync_progress (#243).
//   limit    requests tokens until the daily limit answers, then opens the
//            real playground page in a new browser and presses Start.
//   record   one 30 s recorded session, then history polled at once (#243).
// USER_KIND=default signs in the first (exempt) test user instead, with its own
// out-dir.
// Never prints the test-login secret or tokens.
import { chmodSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { createRequire } from "node:module";
const require = createRequire("/home3/adnan/repos/SpeechRelay/speechrelay-play/package.json");
const { chromium, request } = require("@playwright/test");

const APP = "https://app.speechrelay.online";
const PLAY = "https://play.speechrelay.online";
const WS = "wss://api.speechrelay.online";
const [outDir, step, wav] = process.argv.slice(2);
mkdirSync(outDir, { recursive: true });
const state = `${outDir}/state.json`;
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
  const r = await ctx.post(`${APP}/api/test-login${process.env.USER_KIND === "default" ? "" : "?user=limited"}`);
  log("test-login", r.status());
  await ctx.storageState({ path: state });
  chmodSync(state, 0o600);
  const a = await (await api()).get(`${APP}/api/playground/account`);
  log("account", await a.json());
}

if (step === "quota") {
  const audio = pcm(wav);
  const ctx = await api();
  const a = await token(ctx);
  const b = await token(ctx);
  // The grant is 300 s and the worker cuts at 1.25 x; 420 s is past both.
  const runs = await Promise.all([
    stream("A", a.token, a, audio, 420),
    stream("B1", b.token, b, audio, 420),
    (async () => { await sleep(2000); return stream("B2", b.token, b, audio, 420); })(),
  ]);
  // Usage is written when a session ends; the key store caches for 5 s.
  await sleep(15000);
  const replays = [await stream("A-replay", a.token, a, audio, 30), await stream("B-replay", b.token, b, audio, 30)];
  writeFileSync(`${outDir}/quota.json`, JSON.stringify({ runs, replays }, null, 1));
  writeFileSync(`${outDir}/sessions.json`, JSON.stringify(runs.map((r) => r.sessionId).filter(Boolean)));
}

if (step === "record") {
  const ctx = await api();
  const grant = await token(ctx);
  const run = await stream("R", grant.token, grant, pcm(wav), 30);
  writeFileSync(`${outDir}/sessions.json`, JSON.stringify([run.sessionId]));
}

if (step === "record" || step === "history") {
  const want = new Set(JSON.parse(readFileSync(`${outDir}/sessions.json`, "utf8")));
  const ctx = await api();
  const t0 = Date.now();
  for (let i = 0; i < 40 && want.size; i++) {
    const started = Date.now();
    const r = await ctx.get(`${APP}/api/sessions`, { headers: { Origin: APP } });
    const b = await r.json();
    const ids = new Set((b.sessions ?? []).map((s) => s.session_id));
    const found = [...want].filter((id) => ids.has(id));
    log("history", { request: i, atS: Math.round((started - t0) / 1000), ms: Date.now() - started, status: r.status(), sync_progress: b.sync_progress, found });
    for (const id of found) want.delete(id);
    await sleep(10000);
  }
  log("history-missing", [...want]);
}

if (step === "limit") {
  const ctx = await api();
  for (let i = 0; i < 6; i++) if ((await token(ctx)).error) break;
  const browser = await chromium.launch({ args: ["--use-fake-ui-for-media-stream", "--use-fake-device-for-media-stream"] });
  const context = await browser.newContext({ storageState: state, viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();
  const tokens = [];
  page.on("response", (r) => r.url().endsWith("/api/playground/token") && tokens.push(r.status()));
  // Clicking before the account request returns shows the sign-in prompt.
  await page.goto(`${PLAY}/`, { waitUntil: "networkidle" });
  await page.getByRole("button", { name: "Start microphone" }).click();
  await page.waitForFunction(() => document.querySelector("main h2:focus"), null, { timeout: 60000 });
  log("new-tab", { heading: await page.locator("main h2:focus").innerText(), tokenResponses: tokens, actions: await page.locator("main button, main a").allInnerTexts() });
  await page.screenshot({ path: `${outDir}/limit-1440.png`, fullPage: true });
  await browser.close();
}
