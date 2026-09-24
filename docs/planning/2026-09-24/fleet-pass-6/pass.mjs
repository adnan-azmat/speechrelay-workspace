// Session-6 fleet pass, as the #238 test user on play.speechrelay.online.
//
//   node pass.mjs <out-dir> <step> [clip.wav]
// step:
//   refuse  #240: the real page asks for three speakers (play sends two), which
//           the playground token forbids; record what the page shows.
//   record  #189: one recorded session, then check the "View in session
//           history" link and follow it signed in.
// Needs <out-dir>/state.json from storage-107/proof.mjs's login step.
// Never prints the test-login secret, tokens or SAS URLs.
import { createRequire } from "node:module";
const require = createRequire("/home3/adnan/repos/SpeechRelay/speechrelay-play/package.json");
const { chromium } = require("@playwright/test");

const PLAY = "https://play.speechrelay.online";
const [outDir, step, wav] = process.argv.slice(2);
const log = (k, v) => console.log(new Date().toISOString(), k, JSON.stringify(v));

const args = ["--use-fake-ui-for-media-stream", "--use-fake-device-for-media-stream",
  "--autoplay-policy=no-user-gesture-required"];
if (wav) args.push(`--use-file-for-fake-audio-capture=${wav}%noloop`);
const browser = await chromium.launch({ args });
const context = await browser.newContext({ storageState: `${outDir}/state.json`, viewport: { width: 1440, height: 900 } });
await context.addInitScript((refuse) => {
  const Native = window.WebSocket;
  window.__got = []; window.__close = null;
  window.WebSocket = class extends Native {
    constructor(u, p) {
      super(u, p);
      if (![].concat(p ?? []).includes("dicon.v1")) return;
      this.addEventListener("message", (m) => typeof m.data === "string" && window.__got.push(m.data));
      this.addEventListener("close", (e) => { window.__close = { code: e.code, reason: e.reason }; });
      const send = this.send.bind(this);
      this.send = (d) => {
        if (refuse && typeof d === "string" && d.includes('"session.create"'))
          d = JSON.stringify({ ...JSON.parse(d), expected_num_speakers: 3 });
        return send(d);
      };
    }
  };
}, step === "refuse");
const page = await context.newPage();
page.on("response", async (r) => {
  if (r.url().endsWith("/api/playground/token"))
    log("token-response", { status: r.status(), store_content: (await r.json().catch(() => ({}))).store_content });
});
// Clicking before the account request returns shows the sign-in prompt.
await page.goto(`${PLAY}/`, { waitUntil: "networkidle" });
await page.getByRole("button", { name: "Start microphone" }).click();
const started = Date.now();

if (step === "refuse") {
  await page.waitForFunction(() => window.__close, null, { timeout: 60000 }).catch(async (e) => {
    log("stuck", { got: await page.evaluate(() => window.__got), text: (await page.locator("main").innerText()).replace(/\s+/g, " ").slice(0, 500) });
    await page.screenshot({ path: `${outDir}/stuck.png`, fullPage: true });
    throw e;
  });
  await page.waitForTimeout(1500);
  const got = await page.evaluate(() => window.__got.map((e) => JSON.parse(e)));
  log("frames", got.map((e) => ({ type: e.type, code: e.code, retryable: e.retryable })));
  log("close", { ...(await page.evaluate(() => window.__close)), afterMs: Date.now() - started });
  log("page", (await page.locator("main").innerText()).replace(/\s+/g, " ").slice(0, 500));
  log("try-again", await page.getByRole("button", { name: /Try again/ }).count());
  await page.screenshot({ path: `${outDir}/refused-1440.png`, fullPage: true });
}

if (step === "record") {
  await page.waitForFunction(() => window.__got.some((e) => e.includes('"session.accepted"')), null, { timeout: 120000 });
  await page.waitForTimeout(25000);
  await page.getByRole("button", { name: /Finish session/ }).click();
  await page.waitForFunction(() => window.__got.some((e) => e.includes('"session.completed"') || e.includes('"type":"error"')), null, { timeout: 120000 });
  const got = await page.evaluate(() => window.__got.map((e) => JSON.parse(e)));
  const done = got.find((e) => e.type === "session.completed" || e.type === "error");
  log("result", { type: done.type, code: done.code, audio_seconds: done.audio_seconds, finals: got.filter((e) => e.type === "transcript.final").length });
  await page.waitForTimeout(1500);
  log("page", (await page.locator("main").innerText()).replace(/\s+/g, " ").slice(-400));
  const history = page.getByRole("link", { name: /session history/i });
  log("history-link", { count: await history.count(), href: await history.first().getAttribute("href").catch(() => null) });
  await page.screenshot({ path: `${outDir}/recorded-1440.png`, fullPage: true });
  await history.first().focus();
  log("focus-visible", await page.evaluate(() => getComputedStyle(document.activeElement).outlineStyle !== "none"));
  await history.first().click();
  await page.waitForLoadState("networkidle");
  log("followed", { url: new URL(page.url()).origin + new URL(page.url()).pathname, h1: await page.locator("h1").first().innerText().catch(() => null) });
  await page.screenshot({ path: `${outDir}/history-1440.png`, fullPage: true });
}
await browser.close();
