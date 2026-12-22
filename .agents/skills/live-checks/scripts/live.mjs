// Live checks on production as the two test-login users (#238, #244).
//
//   node live.mjs <step> [args] [--as exempt|limited] [--out <dir>]
//
// steps:
//   login                      sign in; cookies go to the private state dir only
//   account                    the playground account as the page sees it
//   record [clip] [seconds]    one recorded session over the worker WebSocket;
//                              prints its session id (not a secret)
//   pair <clip>                one token on two sockets 2 s apart (#246): the
//                              second must be refused before audio
//   history [session-id]       lists history (this is what syncs new sessions
//                              in, sync-on-view); polls until the id appears
//   cross <session-id>         this user asks for another user's session; each
//                              answer is compared with an id nobody has. Run it
//                              as the owner first (positive control)
//   token-file                 writes one playground token to <state>/token
//                              (mode 600) for scripts/soak_concurrent.py
//   journey <clip>             real browser, signed out: www -> Playground ->
//                              sign in -> control /playground -> /signin ->
//                              Google (stops at Google's page), then the test
//                              login and the stored callback -> playground with
//                              Start microphone -> one session (#130)
//
// The fleet must be up for record, pair, token-file sessions and journey (see
// fleet.sh). State: $LIVE_STATE_DIR or ~/.cache/speechrelay-live (mode 700).
// Never prints the test-login secret, cookies, tokens, SAS URLs or OAuth state.
import { chmodSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { createRequire } from "node:module";
const require = createRequire(new URL("../../../../speechrelay-play/package.json", import.meta.url));
const { chromium, request } = require("@playwright/test");

const WWW = "https://www.speechrelay.online";
const APP = "https://app.speechrelay.online";
const PLAY = "https://play.speechrelay.online";
const WS = "wss://api.speechrelay.online";

const argv = process.argv.slice(2);
const option = (name, fallback) => {
  const i = argv.indexOf(name);
  if (i < 0) return fallback;
  const [value] = argv.splice(i, 2).slice(1);
  return value;
};
const kind = option("--as", "exempt");
const outDir = option("--out", ".");
const [step, ...args] = argv;
if (!["exempt", "limited"].includes(kind)) throw new Error("--as is exempt or limited");
const stateDir = process.env.LIVE_STATE_DIR ?? `${homedir()}/.cache/speechrelay-live`;
mkdirSync(stateDir, { recursive: true, mode: 0o700 });
chmodSync(stateDir, 0o700);
mkdirSync(outDir, { recursive: true });
const state = `${stateDir}/${kind}-state.json`;
const log = (k, v) => console.log(new Date().toISOString(), k, JSON.stringify(v));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const api = (origin = PLAY) => request.newContext({ storageState: state, extraHTTPHeaders: { Origin: origin } });
const secret = () => readFileSync(`${homedir()}/.config/speechrelay/test-login-secret`, "utf8").trim();
const loginPath = () => `${APP}/api/test-login${kind === "limited" ? "?user=limited" : ""}`;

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
function stream(name, grant, audio, maxSeconds) {
  return new Promise((resolve) => {
    const out = { name, events: [], sentSeconds: 0, sessionId: null, close: null, partials: [] };
    const ws = new WebSocket(`${WS}/v1/stream`, ["dicon.v1", `bearer.${grant.token}`]);
    ws.binaryType = "arraybuffer";
    let timer = null;
    ws.onopen = () => ws.send(JSON.stringify({
      type: "session.create", protocol_version: "1.0", mode: "mt_asr", expected_num_speakers: 2,
      ...(grant.store_content ? { store_content: true, retention_seconds: grant.retention_seconds } : {}),
    }));
    ws.onmessage = (m) => {
      if (typeof m.data !== "string") return;
      const e = JSON.parse(m.data);
      if (e.type === "transcript.final") out.finals = (out.finals ?? 0) + 1;
      // Words as published, with the session time the worker had reached (#274).
      if (e.type === "transcript.partial" && e.appended?.length) out.partials.push({ speaker: e.speaker, appended: e.appended, audio_end_s: e.audio_end_s, sent_s: out.sentSeconds });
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
      log(`${name}-done`, { ...out, partials: out.partials.length });
      resolve(out);
    };
  });
}

const steps = {
  async login() {
    const ctx = await request.newContext({ extraHTTPHeaders: { Origin: APP, Authorization: `Bearer ${secret()}` } });
    const r = await ctx.post(loginPath());
    log("test-login", { kind, status: r.status() });
    await ctx.storageState({ path: state });
    chmodSync(state, 0o600);
    await steps.account();
  },

  async account() {
    const a = await (await api()).get(`${APP}/api/playground/account`);
    log("account", { kind, ...(await a.json()) });
  },

  async record(clip, seconds = "30") {
    const grant = await token(await api());
    const run = await stream("record", grant, pcm(clip), Number(seconds));
    writeFileSync(`${outDir}/record-${kind}.json`, JSON.stringify({ sessionId: run.sessionId, finals: run.finals ?? 0, close: run.close }));
    writeFileSync(`${outDir}/partials-${kind}.json`, JSON.stringify(run.partials, null, 0));
  },

  async pair(clip) {
    const audio = pcm(clip);
    const grant = await token(await api());
    // A limited grant is 300 s and the worker cuts at 1.25 x; 420 s is past both.
    const runs = await Promise.all([
      stream("first", grant, audio, 420),
      (async () => { await sleep(2000); return stream("second", grant, audio, 30); })(),
    ]);
    writeFileSync(`${outDir}/pair.json`, JSON.stringify(runs, null, 1));
  },

  async history(want) {
    const ctx = await api(APP);
    // New recordings reach storage 0-5 min after a session (the upload timer),
    // plus up to control's 60 s rescan cooldown.
    for (let i = 0; i < (want ? 40 : 1); i++) {
      const r = await ctx.get(`${APP}/api/sessions`);
      const b = await r.json();
      const ids = (b.sessions ?? []).map((s) => s.session_id);
      log("history", { kind, status: r.status(), sync_progress: b.sync_progress, ids });
      if (!want || ids.includes(want)) return;
      await sleep(15000);
    }
    log("history-missing", want);
  },

  async cross(id) {
    const unknown = "0".repeat(32);
    const ctx = await request.newContext({ storageState: state, extraHTTPHeaders: { Origin: APP }, maxRedirects: 0 });
    const paths = (sid) => [`/api/sessions/${sid}`, `/api/sessions/${sid}/download?format=json`, `/api/sessions/${sid}/download?format=audio`, `/dashboard/sessions/${sid}`];
    const read = async (path, sid) => {
      const r = await ctx.get(`${APP}${path}`, { maxRedirects: 0 });
      // A page may echo the id it was asked for; remove it before comparing.
      const body = (await r.text()).replaceAll(sid, "");
      const location = r.headers()["location"];
      return { status: r.status(), redirect: location ? new URL(location).origin : null, length: body.length, body };
    };
    for (const [path, control] of paths(id).map((p, i) => [p, paths(unknown)[i]])) {
      const [a, b] = [await read(path, id), await read(control, unknown)];
      const identical = a.status === b.status && a.redirect === b.redirect && a.body === b.body;
      log("cross", { kind, path: path.replace(id, "<id>"), target: { status: a.status, redirect: a.redirect, length: a.length }, unknown: { status: b.status, length: b.length }, identical });
    }
  },

  async "token-file"() {
    const grant = await token(await api());
    writeFileSync(`${stateDir}/token`, grant.token ?? "", { mode: 0o600 });
    log("token-file", { ok: typeof grant.token === "string", path: `${stateDir}/token` });
  },

  async journey(clip) {
    // Chromium's fake microphone starts at launch and the page drops audio sent
    // before its socket opens: give the clip ~5 s of leading silence.
    const browser = await chromium.launch({ args: ["--use-fake-ui-for-media-stream", "--use-fake-device-for-media-stream",
      "--autoplay-policy=no-user-gesture-required", `--use-file-for-fake-audio-capture=${clip}%noloop`] });
    const where = (u) => { const x = new URL(u); const cb = x.searchParams.get("callbackUrl"); return x.origin + x.pathname + (cb ? `?callbackUrl=${cb}` : ""); };
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    await context.addInitScript(() => {
      const Native = window.WebSocket;
      window.__got = [];
      window.WebSocket = class extends Native {
        constructor(u, p) {
          super(u, p);
          if ([].concat(p ?? []).includes("dicon.v1"))
            this.addEventListener("message", (m) => typeof m.data === "string" && window.__got.push(m.data));
        }
      };
    });
    const page = await context.newPage();
    await page.goto(WWW, { waitUntil: "networkidle" });
    await page.getByRole("link", { name: /^Playground$/ }).first().click();
    await page.waitForLoadState("networkidle");
    log("signed-out", { at: where(page.url()), start: await page.getByRole("button", { name: "Start microphone" }).count() });
    await page.getByRole("link", { name: "Sign in with Google or GitHub" }).first().click();
    await page.waitForLoadState("networkidle");
    log("sign-in-page", { at: where(page.url()), providers: await page.locator("main button").allInnerTexts() });
    await page.screenshot({ path: `${outDir}/journey-signin-1440.png`, fullPage: true });
    const google = page.waitForRequest((r) => new URL(r.url()).hostname === "accounts.google.com", { timeout: 30000 });
    await page.getByRole("button", { name: /Google/ }).click();
    const toGoogle = new URL((await google).url());
    const stored = (await context.cookies(APP)).find((c) => c.name.endsWith("authjs.callback-url"));
    const callback = stored ? decodeURIComponent(stored.value) : null;
    log("to-provider", { host: toGoogle.hostname, redirect_uri: toGoogle.searchParams.get("redirect_uri"), callback });
    await page.goto("about:blank");
    // The test login stands in for Google's answer; Auth.js would now send the
    // browser to the stored callback.
    const login = await context.request.post(loginPath(), { headers: { Origin: APP, Authorization: `Bearer ${secret()}` } });
    log("test-login", { kind, status: login.status() });
    await page.goto(callback, { waitUntil: "networkidle" });
    const start = page.getByRole("button", { name: "Start microphone" });
    log("returned", { at: where(page.url()), start: await start.count(), header: (await page.locator("header").innerText()).replace(/\s+/g, " ") });
    await page.screenshot({ path: `${outDir}/journey-return-1440.png`, fullPage: true });
    await start.click();
    await page.waitForFunction(() => window.__got.some((e) => e.includes('"session.accepted"')), null, { timeout: 120000 });
    await page.waitForTimeout(30000);
    await page.getByRole("button", { name: /Finish session/ }).click();
    await page.waitForFunction(() => window.__got.some((e) => e.includes('"session.completed"') || e.includes('"type":"error"')), null, { timeout: 120000 });
    const got = await page.evaluate(() => window.__got.map((e) => JSON.parse(e)));
    const done = got.find((e) => e.type === "session.completed" || e.type === "error");
    log("session", { type: done.type, code: done.code, reason: done.reason, audio_seconds: done.audio_seconds,
      finals: got.filter((e) => e.type === "transcript.final").length, session_id: got.find((e) => e.type === "session.accepted")?.session_id });
    await page.waitForTimeout(1500);
    await page.screenshot({ path: `${outDir}/journey-session-1440.png`, fullPage: true });
    await browser.close();
  },
};

if (!steps[step]) throw new Error(`unknown step ${step}; see the header of this file`);
await steps[step](...args);
