// #92 residual: what the playground page shows when the worker drains under an
// open session. A real browser as the exempt test user (saved storage state,
// so no new login revokes the API cookie) streams a clip; once it is
// streaming this writes <out>/streaming, and the operator scales the worker
// tier in with ingress still up. The page is captured at drain.notice and
// after the socket closes.
//
//   node drain.mjs <clip-with-5-s-lead-silence> <out-dir>
import { writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { createRequire } from "node:module";
const require = createRequire("/home3/adnan/repos/SpeechRelay/speechrelay-play/package.json");
const { chromium } = require("@playwright/test");

const [clip, out] = process.argv.slice(2);
const log = (k, v) => console.log(new Date().toISOString(), k, JSON.stringify(v));
const state = `${process.env.LIVE_STATE_DIR ?? `${homedir()}/.cache/speechrelay-live`}/exempt-state.json`;

const browser = await chromium.launch({ args: ["--use-fake-ui-for-media-stream", "--use-fake-device-for-media-stream",
  "--autoplay-policy=no-user-gesture-required", `--use-file-for-fake-audio-capture=${clip}%noloop`] });
const context = await browser.newContext({ storageState: state, viewport: { width: 1440, height: 900 } });
await context.addInitScript(() => {
  const Native = window.WebSocket;
  window.__got = [];
  window.__close = null;
  window.WebSocket = class extends Native {
    constructor(u, p) {
      super(u, p);
      if ([].concat(p ?? []).includes("dicon.v1")) {
        this.addEventListener("message", (m) => typeof m.data === "string" && window.__got.push(m.data));
        this.addEventListener("close", (c) => { window.__close = { code: c.code, at: Date.now() }; });
      }
    }
  };
});
const page = await context.newPage();
page.on("console", (m) => m.type() === "error" && log("console-error", m.text().slice(0, 200)));
const seen = () => page.evaluate(() => window.__got.map((e) => JSON.parse(e)).filter((e) => !["transcript.partial", "transcript.final", "speaker.update"].includes(e.type)).map((e) => ({ type: e.type, state: e.state, reason: e.reason, code: e.code })));
const main = async () => (await page.locator("main").innerText()).replace(/\n{2,}/g, "\n").slice(0, 1500);
const shoot = async (name) => {
  for (const [w, h] of [[1440, 900], [768, 1024], [375, 812]]) {
    await page.setViewportSize({ width: w, height: h });
    await page.screenshot({ path: `${out}/${name}-${w}.png`, fullPage: true });
  }
  await page.setViewportSize({ width: 1440, height: 900 });
};

await page.goto("https://play.speechrelay.online/", { waitUntil: "networkidle" });
const start = page.getByRole("button", { name: "Start microphone" });
log("loaded", { start: await start.count() });
await start.click();
try {
  await page.waitForFunction(() => window.__got.some((e) => e.includes('"session.accepted"')), null, { timeout: 120000 });
} catch (error) {
  // Say what the page shows instead of only "timeout" (2026-09-25, #247).
  log("not-accepted", { frames: await seen(), main: await main() });
  await shoot("not-accepted");
  throw error;
}
await page.waitForTimeout(20000);
log("streaming", { frames: await seen(), finals: await page.evaluate(() => window.__got.filter((e) => e.includes('"transcript.final"')).length) });
writeFileSync(`${out}/streaming`, new Date().toISOString());

await page.waitForFunction(() => window.__got.some((e) => e.includes('"drain.notice"')), null, { timeout: 600000 });
await page.waitForTimeout(1500);
log("drain-notice", { frames: await seen(), main: await main() });
await shoot("drain-notice");

await page.waitForFunction(() => window.__close !== null, null, { timeout: 180000 });
await page.waitForTimeout(2500);
log("closed", { close: await page.evaluate(() => window.__close.code), frames: await seen(), main: await main(),
  buttons: await page.locator("main button").allInnerTexts() });
await shoot("closed");
await browser.close();
