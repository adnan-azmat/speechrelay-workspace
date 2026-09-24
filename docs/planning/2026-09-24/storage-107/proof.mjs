// #107 live proof: sign in as the #238 test user, record one playground
// session through play.speechrelay.online, and check it end to end.
//
//   node proof.mjs <out-dir> <clip.wav> <step>
// step: login | record | history | off
// Never prints the test-login secret, tokens or SAS URLs.
import { mkdirSync, readFileSync, writeFileSync, chmodSync } from "node:fs";
import { homedir } from "node:os";
import { createRequire } from "node:module";
const require = createRequire("/home3/adnan/repos/SpeechRelay/speechrelay-play/package.json");
const { chromium, request } = require("@playwright/test");

const PLAY = "https://play.speechrelay.online";
const APP = "https://app.speechrelay.online";
const [outDir, wav, step] = process.argv.slice(2);
mkdirSync(outDir, { recursive: true });
const state = `${outDir}/state.json`;
const log = (k, v) => console.log(new Date().toISOString(), k, JSON.stringify(v));

async function api() {
  return request.newContext({ storageState: state, extraHTTPHeaders: { Origin: APP } });
}

if (step === "login") {
  const secret = readFileSync(`${homedir()}/.config/speechrelay/test-login-secret`, "utf8").trim();
  const ctx = await request.newContext({ extraHTTPHeaders: { Origin: APP, Authorization: `Bearer ${secret}` } });
  const r = await ctx.post(`${APP}/api/test-login`);
  log("test-login", r.status());
  await ctx.storageState({ path: state });
  chmodSync(state, 0o600);
  const a = await (await api()).get(`${APP}/api/playground/account`, { headers: { Origin: PLAY } });
  log("account", await a.json());
  const s = await (await api()).get(`${APP}/api/settings/retention`);
  log("retention", await s.json());
}

if (step === "off" || step === "on") {
  const r = await (await api()).put(`${APP}/api/settings/retention`, {
    data: { surface: "playground", retention_seconds: step === "off" ? 0 : 2592000 },
  });
  log("set-retention", [r.status(), await r.json()]);
}

if (step === "record") {
  const browser = await chromium.launch({
    args: ["--use-fake-ui-for-media-stream", "--use-fake-device-for-media-stream",
      `--use-file-for-fake-audio-capture=${wav}%noloop`, "--autoplay-policy=no-user-gesture-required"],
  });
  const context = await browser.newContext({ storageState: state, viewport: { width: 1440, height: 900 } });
  await context.addInitScript(() => {
    const Native = window.WebSocket;
    window.__sent = []; window.__got = [];
    window.WebSocket = class extends Native {
      constructor(u, p) {
        super(u, p);
        if (![].concat(p ?? []).includes("dicon.v1")) return;
        this.addEventListener("message", (m) => typeof m.data === "string" && window.__got.push(m.data));
        const send = this.send.bind(this);
        this.send = (d) => { if (typeof d === "string") window.__sent.push(d); return send(d); };
      }
    };
  });
  const page = await context.newPage();
  page.on("response", async (r) => {
    if (r.url().endsWith("/api/playground/token")) {
      const b = await r.json().catch(() => ({}));
      log("token-response", { status: r.status(), store_content: b.store_content, retention_seconds: b.retention_seconds });
    }
  });
  await page.goto(`${PLAY}/`);
  await page.getByRole("button", { name: "Start microphone" }).click();
  await page.waitForFunction(() => window.__got.some((e) => e.includes('"session.accepted"')), null, { timeout: 120000 })
    .catch(async (e) => {
      await page.screenshot({ path: `${outDir}/play-stuck-${Date.now()}.png`, fullPage: true });
      log("stuck", { sent: await page.evaluate(() => window.__sent), text: (await page.locator("main").innerText()).slice(0, 600) });
      throw e;
    });
  await page.waitForTimeout(25000);
  await page.getByRole("button", { name: /Finish session/ }).click();
  await page.waitForFunction(() => window.__got.some((e) => e.includes('"session.completed"') || e.includes('"type":"error"')), null, { timeout: 120000 });
  const sent = await page.evaluate(() => window.__sent);
  const got = await page.evaluate(() => window.__got.map((e) => JSON.parse(e)));
  const create = JSON.parse(sent.find((s) => s.includes("session.create")));
  const done = got.find((e) => e.type === "session.completed" || e.type === "error");
  const accepted = got.find((e) => e.type === "session.accepted");
  log("session.create", create);
  log("result", { session_id: accepted?.session_id, done: { type: done.type, code: done.code, reason: done.reason, audio_seconds: done.audio_seconds } });
  const finals = got.filter((e) => e.type === "transcript.final").length;
  log("finals", finals);
  await page.screenshot({ path: `${outDir}/play-after-${Date.now()}.png`, fullPage: true });
  const text = await page.locator("main").innerText();
  log("notice", { kept: text.includes("A copy is kept in your account"), notSaved: text.includes("Not saved.") });
  writeFileSync(`${outDir}/last-session.json`, JSON.stringify({ session_id: accepted?.session_id, finals }));
  await browser.close();
}

if (step === "history") {
  const ctx = await api();
  const want = JSON.parse(readFileSync(`${outDir}/last-session.json`, "utf8")).session_id;
  const r = await ctx.get(`${APP}/api/sessions`);
  const body = await r.json();
  const rows = body.sessions ?? body.items ?? [];
  log("sessions", { status: r.status(), keys: Object.keys(body), count: rows.length, sync: body.sync ?? body.status });
  const row = rows.find((s) => JSON.stringify(s).includes(want));
  log("row", row ? Object.fromEntries(Object.entries(row).filter(([k]) => !/url|sas/i.test(k))) : null);
  if (!row || process.argv[5] !== "full") process.exit(0);
  const t = await ctx.get(`${APP}/api/sessions/${want}/download?format=json`);
  // The stored transcript is JSONL (the worker's wire events), not one JSON document.
  const lines = (await t.text()).split("\n").filter(Boolean).map((l) => JSON.parse(l));
  const txt = await ctx.get(`${APP}/api/sessions/${want}/download`);
  log("transcript", { status: t.status(), type: t.headers()["content-type"], events: lines.length, finals: lines.filter((e) => e.type === "transcript.final").length, text: [txt.status(), (await txt.text()).length] });
  const a = await ctx.get(`${APP}/api/sessions/${want}/download?format=audio`, { maxRedirects: 0 });
  const loc = a.headers()["location"];
  log("audio-redirect", { status: a.status(), host: loc && new URL(loc).host, se: loc && new URL(loc).searchParams.get("se") });
  const blob = await ctx.get(loc, { headers: { Origin: "" } });
  const bytes = (await blob.body()).length;
  log("audio-fetch", { status: blob.status(), bytes, riff: (await blob.body()).subarray(0, 4).toString() });
  await new Promise((r) => setTimeout(r, 65000));
  const late = await ctx.get(loc);
  log("audio-after-65s", late.status());
  const d = await ctx.delete(`${APP}/api/sessions/${want}`);
  log("delete", d.status());
  const again = await ctx.get(`${APP}/api/sessions/${want}`);
  log("get-after-delete", again.status());
  const a2 = await ctx.get(`${APP}/api/sessions/${want}/download?format=audio`, { maxRedirects: 0 });
  log("audio-after-delete", a2.status());
}
