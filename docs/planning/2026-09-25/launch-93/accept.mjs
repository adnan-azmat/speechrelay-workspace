// #93 / #239 live acceptance steps not covered by storage-107/proof.mjs,
// storage-107/negative.mjs or fleet-pass-6/pass.mjs, as the #238 test user.
//
//   node accept.mjs <out-dir> <step>
// step:
//   offline    fleet at capacity 0: what the real page says after Start.
//   v239       #239: a session asking to store for 12345 s is refused.
//   replay     a token that already opened a session opens another.
//   busy       fill the host (four sessions), then a fifth socket and the real
//              page; then release the four and time the next admission.
// Needs <out-dir>/state.json from storage-107/proof.mjs's login step.
// Never prints the test-login secret or tokens.
import { createRequire } from "node:module";
const require = createRequire("/home3/adnan/repos/SpeechRelay/speechrelay-play/package.json");
const { chromium, request } = require("@playwright/test");

const APP = "https://app.speechrelay.online";
const PLAY = "https://play.speechrelay.online";
const WS = "wss://api.speechrelay.online";
const [outDir, step] = process.argv.slice(2);
const log = (k, v) => console.log(new Date().toISOString(), k, JSON.stringify(v));
const api = await request.newContext({ storageState: `${outDir}/state.json`, extraHTTPHeaders: { Origin: PLAY } });

async function token() {
  const r = await api.post(`${APP}/api/playground/token`);
  const b = await r.json();
  log("token", { status: r.status(), store_content: b.store_content, retention_seconds: b.retention_seconds, error: b.error?.code });
  return b.token;
}

const create = (extra) => ({ type: "session.create", protocol_version: "1.0", mode: "mt_asr", expected_num_speakers: 2, ...extra });

// Opens a socket and sends `first`. Resolves on close, or on acceptance when
// `hold` is set (the socket then stays open for the caller).
function probe(tok, first, { hold = false } = {}) {
  return new Promise((resolve) => {
    const events = [];
    const ws = new WebSocket(`${WS}/v1/stream`, ["dicon.v1", `bearer.${tok}`]);
    ws.onopen = () => ws.send(JSON.stringify(first));
    ws.onmessage = (m) => {
      const e = JSON.parse(m.data);
      events.push({ type: e.type, code: e.code, retryable: e.retryable, message: e.message });
      if (e.type === "session.accepted" && hold) resolve({ events, close: null, ws });
    };
    ws.onclose = (c) => resolve({ events, close: { code: c.code, reason: c.reason }, ws });
  });
}

async function playPage({ start = true } = {}) {
  const browser = await chromium.launch({ args: ["--use-fake-ui-for-media-stream", "--use-fake-device-for-media-stream"] });
  const context = await browser.newContext({ storageState: `${outDir}/state.json`, viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();
  // Clicking before the account request returns shows the sign-in prompt.
  await page.goto(`${PLAY}/`, { waitUntil: "networkidle" });
  if (start) await page.getByRole("button", { name: "Start microphone" }).click();
  return { browser, page };
}

async function panel(page, name) {
  await page.waitForFunction(() => document.querySelector("main h2:focus"), null, { timeout: 60000 });
  log(`${name}-heading`, await page.locator("main h2:focus").innerText());
  log(`${name}-actions`, await page.locator("main button, main a").allInnerTexts());
  await page.screenshot({ path: `${outDir}/${name}-1440.png`, fullPage: true });
}

// The page checks the fleet on load, so a stopped fleet shows its state
// without a Start press.
if (step === "offline") {
  const { browser, page } = await playPage({ start: false });
  log("offline-text", (await page.locator("main").innerText()).replace(/\s+/g, " ").slice(0, 900));
  log("offline-start-buttons", await page.getByRole("button", { name: "Start microphone" }).count());
  await page.screenshot({ path: `${outDir}/offline-1440.png`, fullPage: true });
  await browser.close();
}

if (step === "v239") {
  const r = await probe(await token(), create({ store_content: true, retention_seconds: 12345 }));
  log("retention-12345", r);
}

if (step === "replay") {
  const tok = await token();
  const first = await probe(tok, create({}), { hold: true });
  log("first", first.events);
  first.ws.send(JSON.stringify({ type: "session.cancel" }));
  await new Promise((r) => setTimeout(r, 2000));
  first.ws.close();
  const again = await probe(tok, create({}), { hold: true });
  log("replayed", { events: again.events, close: again.close });
  if (!again.close) { again.ws.send(JSON.stringify({ type: "session.cancel" })); again.ws.close(); }
}

if (step === "busy") {
  const held = [];
  for (let i = 0; i < 4; i++) {
    const r = await probe(await token(), create({}), { hold: true });
    log(`hold-${i}`, { events: r.events, close: r.close });
    if (!r.close) held.push(r.ws);
  }
  const fifth = await probe(await token(), create({}), { hold: true });
  log("fifth", { events: fifth.events, close: fifth.close });
  if (!fifth.close) held.push(fifth.ws);
  const { browser, page } = await playPage();
  await panel(page, "busy");
  await browser.close();
  for (const ws of held) { ws.send(JSON.stringify({ type: "session.cancel" })); ws.close(); }
  const released = Date.now();
  for (let attempt = 0; attempt < 30; attempt++) {
    const r = await probe(await token(), create({}), { hold: true });
    const ok = !r.close;
    log("after-release", { attempt, afterMs: Date.now() - released, events: r.events, close: r.close });
    if (ok) { r.ws.send(JSON.stringify({ type: "session.cancel" })); r.ws.close(); break; }
    await new Promise((r) => setTimeout(r, 1000));
  }
}
await api.dispose();
