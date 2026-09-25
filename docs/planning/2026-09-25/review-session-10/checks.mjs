// Session 10 live checks on production (#132, #154, #201, #92), run beside the
// workspace live-checks skill and sharing its signed-in state directory.
//
//   node checks.mjs origin <session-id>         #132, as the exempt user
//   node checks.mjs grants [--refuse]           #154, as the limited user
//   node checks.mjs stall <clip> --out <dir>    #201, as the exempt user
//   node checks.mjs watch <wav> <seconds>       #92: one long session, every
//                                               non-transcript frame timestamped
//
// Never prints the test-login secret, cookies or tokens.
import { readFileSync } from "node:fs";
import { homedir } from "node:os";
import { createRequire } from "node:module";
const require = createRequire("/home3/adnan/repos/SpeechRelay/speechrelay-play/package.json");
const { chromium, request } = require("@playwright/test");

const APP = "https://app.speechrelay.online";
const PLAY = "https://play.speechrelay.online";
const WS = "wss://api.speechrelay.online";
const FOREIGN = "https://evil.example";

const argv = process.argv.slice(2);
const flag = (name) => { const i = argv.indexOf(name); if (i < 0) return false; argv.splice(i, 1); return true; };
const option = (name, fallback) => { const i = argv.indexOf(name); if (i < 0) return fallback; return argv.splice(i, 2)[1]; };
const outDir = option("--out", ".");
const refuse = flag("--refuse");
const [step, ...args] = argv;
const stateDir = process.env.LIVE_STATE_DIR ?? `${homedir()}/.cache/speechrelay-live`;
const stateOf = (kind) => `${stateDir}/${kind}-state.json`;
const log = (k, v) => console.log(new Date().toISOString(), k, JSON.stringify(v));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const secret = () => readFileSync(`${homedir()}/.config/speechrelay/test-login-secret`, "utf8").trim();

function pcm(path) {
  const buf = readFileSync(path);
  let at = 12;
  while (at < buf.length) {
    const id = buf.toString("ascii", at, at + 4);
    const size = buf.readUInt32LE(at + 4);
    if (id === "data") return buf.subarray(at + 8, at + 8 + size);
    at += 8 + size + (size % 2);
  }
  throw new Error("no data chunk");
}

// Answers compared as status plus body: a refusal before auth must not depend
// on whether a valid session cookie came with it.
async function send(ctx, method, url, origin, data) {
  const headers = origin ? { Origin: origin } : {};
  const r = await ctx.fetch(url, { method, headers, data, maxRedirects: 0 });
  return { status: r.status(), body: await r.text() };
}

const steps = {
  async origin(sessionId) {
    const signed = await request.newContext({ storageState: stateOf("exempt") });
    const anon = await request.newContext();
    const retention = `${APP}/api/settings/retention`;
    const before = await (await signed.get(retention)).json();
    log("retention-before", { playground_retention_seconds: before.playground_retention_seconds });
    const cases = [
      ["DELETE", `${APP}/api/sessions/${sessionId}`, undefined],
      ["PUT", retention, { surface: "playground", retention_seconds: 604800 }],
      ["POST", `${APP}/api/playground/token`, undefined],
      ["POST", `${APP}/api/keys/${"a".repeat(16)}/revoke`, undefined],
    ];
    for (const [method, url, data] of cases) {
      const path = new URL(url).pathname.replace(sessionId, "<id>");
      for (const origin of [null, FOREIGN]) {
        const [withCookie, withoutCookie] = [await send(signed, method, url, origin, data), await send(anon, method, url, origin, data)];
        log("refused", { method, path, origin: origin ?? "missing", status: withCookie.status, body: withCookie.body,
          identical_to_signed_out: withCookie.status === withoutCookie.status && withCookie.body === withoutCookie.body });
      }
    }
    const still = await signed.get(`${APP}/api/sessions/${sessionId}`);
    log("session-after-refusals", { status: still.status() });
    const saved = await send(signed, "PUT", retention, APP, { surface: "playground", retention_seconds: 604800 });
    log("retention-save-same-origin", saved);
    log("retention-read", { playground_retention_seconds: (await (await signed.get(retention)).json()).playground_retention_seconds });
    const restored = await send(signed, "PUT", retention, APP, { surface: "playground", retention_seconds: before.playground_retention_seconds });
    log("retention-restored", restored);
    const token = await signed.fetch(`${APP}/api/playground/token`, { method: "POST", headers: { Origin: PLAY } });
    log("token-playground-origin", { status: token.status() });
  },

  async grants() {
    const ctx = await request.newContext({ storageState: stateOf("limited"), extraHTTPHeaders: { Origin: PLAY } });
    const account = await (await ctx.get(`${APP}/api/playground/account`)).json();
    log("account", { remaining_seconds: account.remaining_seconds });
    const tokens = [];
    for (let i = 0; i < 6; i++) {
      const r = await ctx.post(`${APP}/api/playground/token`);
      const b = await r.json();
      log("token", { n: i + 1, status: r.status(), error: b.error?.code, retry_after: r.headers()["retry-after"] });
      if (r.status() !== 201) break;
      tokens.push(b);
    }
    log("issued", { count: tokens.length });
    if (!refuse || !tokens.length) return;
    const grant = tokens[0];
    const result = await new Promise((resolve) => {
      const events = [];
      const ws = new WebSocket(`${WS}/v1/stream`, ["dicon.v1", `bearer.${grant.token}`]);
      ws.onopen = () => ws.send(JSON.stringify({ type: "session.create", protocol_version: "1.0", mode: "mt_asr", expected_num_speakers: 2,
        ...(grant.store_content ? { store_content: true, retention_seconds: grant.retention_seconds } : {}) }));
      ws.onmessage = (m) => { if (typeof m.data === "string") { const e = JSON.parse(m.data); events.push({ type: e.type, code: e.code, message: e.message }); } };
      ws.onclose = (c) => resolve({ events, close: { code: c.code, reason: c.reason } });
    });
    log("refused-socket", result);
    const again = await ctx.post(`${APP}/api/playground/token`);
    log("token-after-refusal", { status: again.status(), error: (await again.json()).error?.code });
  },

  async stall(clip) {
    const browser = await chromium.launch({ args: ["--use-fake-ui-for-media-stream", "--use-fake-device-for-media-stream",
      "--autoplay-policy=no-user-gesture-required", `--use-file-for-fake-audio-capture=${clip}%noloop`] });
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    // Stands in for a worker that accepts stream.end and then says nothing:
    // every frame and the close after stream.end are swallowed before the
    // page's own handlers, which are attached after construction.
    await context.addInitScript(() => {
      const Native = window.WebSocket;
      window.__got = [];
      window.__stalled = null;
      window.WebSocket = class extends Native {
        constructor(u, p) {
          super(u, p);
          if (![].concat(p ?? []).includes("dicon.v1")) return;
          const swallow = (e) => { if (window.__stalled) e.stopImmediatePropagation(); };
          this.addEventListener("message", (m) => { if (typeof m.data === "string") window.__got.push({ at: Date.now(), dropped: !!window.__stalled, data: m.data }); swallow(m); });
          this.addEventListener("close", swallow);
          const send = this.send.bind(this);
          this.send = (d) => { if (typeof d === "string" && d.includes('"stream.end"')) window.__stalled = Date.now(); send(d); };
        }
      };
    });
    const login = await context.request.post(`${APP}/api/test-login`, { headers: { Origin: APP, Authorization: `Bearer ${secret()}` } });
    log("test-login", { status: login.status() });
    const page = await context.newPage();
    await page.goto(PLAY, { waitUntil: "networkidle" });
    await page.getByRole("button", { name: "Start microphone" }).click();
    await page.waitForFunction(() => window.__got.some((e) => e.data.includes('"session.accepted"')), null, { timeout: 120000 });
    await page.waitForTimeout(28000);
    await page.getByRole("button", { name: /Finish session/ }).click();
    const finishedAt = Date.now();
    await page.waitForTimeout(3000);
    await page.screenshot({ path: `${outDir}/stall-finishing-1440.png`, fullPage: true });
    log("finishing", { status: (await page.locator("main").innerText()).includes("Finishing") });
    await page.getByText("The final transcript did not arrive").waitFor({ timeout: 60000 });
    const shownAfter = (Date.now() - finishedAt) / 1000;
    const got = await page.evaluate(() => ({ stalled: window.__stalled, got: window.__got }));
    const types = got.got.map((e) => ({ dropped: e.dropped, type: JSON.parse(e.data).type }));
    log("stalled-ending", {
      shown_after_finish_s: shownAfter,
      dropped: types.filter((t) => t.dropped).map((t) => t.type),
      finals_before_stall: types.filter((t) => !t.dropped && t.type === "transcript.final").length,
      buttons: await page.locator("main button").allInnerTexts(),
      links: await page.locator("main a[download], main a").allInnerTexts(),
    });
    await page.waitForTimeout(1000);
    await page.screenshot({ path: `${outDir}/stall-ending-1440.png`, fullPage: true });
    for (const width of [375, 768]) {
      await page.setViewportSize({ width, height: 900 });
      await page.waitForTimeout(300);
      await page.screenshot({ path: `${outDir}/stall-ending-${width}.png`, fullPage: true });
    }
    await browser.close();
  },

  async watch(wav, seconds) {
    const ctx = await request.newContext({ storageState: stateOf("exempt"), extraHTTPHeaders: { Origin: PLAY } });
    const grant = await (await ctx.post(`${APP}/api/playground/token`)).json();
    const audio = pcm(wav);
    await new Promise((resolve) => {
      const ws = new WebSocket(`${WS}/v1/stream`, ["dicon.v1", `bearer.${grant.token}`]);
      let sent = 0, offset = 0, timer = null;
      ws.onopen = () => ws.send(JSON.stringify({ type: "session.create", protocol_version: "1.0", mode: "mt_asr", expected_num_speakers: 2 }));
      ws.onmessage = (m) => {
        if (typeof m.data !== "string") return;
        const e = JSON.parse(m.data);
        if (["transcript.partial", "transcript.final", "speaker.update"].includes(e.type)) return;
        log("frame", { type: e.type, state: e.state, code: e.code, reason: e.reason, message: e.message, sent_s: sent / 10 });
        if (e.type !== "session.accepted") return;
        ws.send(JSON.stringify({ type: "stream.start" }));
        const started = Date.now();
        const tick = () => {
          if (ws.readyState !== WebSocket.OPEN) return;
          const due = Math.floor((Date.now() - started) / 100) + 1;
          while (sent < due && sent < seconds * 10) {
            if (offset + 3200 > audio.length) offset = 0;
            ws.send(audio.subarray(offset, offset + 3200));
            offset += 3200;
            sent++;
          }
          timer = setTimeout(tick, 50);
        };
        tick();
      };
      ws.onclose = (c) => { clearTimeout(timer); log("close", { code: c.code, reason: c.reason, sent_s: sent / 10 }); resolve(); };
    });
  },
};

if (!steps[step]) throw new Error(`unknown step ${step}; see the header of this file`);
await steps[step](...args);
