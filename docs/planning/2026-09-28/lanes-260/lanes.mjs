// #260: one live eight-speaker playground session as the exempt test user,
// then the finished transcript at 1440, 768 and 375 px. Uses the state saved
// by `live.mjs login --as exempt`; never prints cookies or tokens.
import { createRequire } from "node:module";
import { homedir } from "node:os";
const require = createRequire("/home3/adnan/repos/SpeechRelay/speechrelay-play/package.json");
const { chromium } = require("@playwright/test");
const [clip, out] = process.argv.slice(2);
const log = (k, v) => console.log(new Date().toISOString(), k, JSON.stringify(v));
const browser = await chromium.launch({ args: ["--use-fake-ui-for-media-stream", "--use-fake-device-for-media-stream",
  "--autoplay-policy=no-user-gesture-required", `--use-file-for-fake-audio-capture=${clip}%noloop`] });
const context = await browser.newContext({ storageState: `${homedir()}/.cache/speechrelay-live/exempt-state.json`, viewport: { width: 1440, height: 900 } });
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
const errors = [];
page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
await page.goto("https://play.speechrelay.online/", { waitUntil: "networkidle" });
await page.getByRole("button", { name: "Start microphone" }).click();
await page.waitForFunction(() => window.__got.some((e) => e.includes('"session.accepted"')), null, { timeout: 120000 });
await page.waitForTimeout(95000);
await page.getByRole("button", { name: /Finish session/ }).click();
await page.waitForFunction(() => window.__got.some((e) => e.includes('"session.completed"') || e.includes('"type":"error"')), null, { timeout: 120000 });
const got = await page.evaluate(() => window.__got.map((e) => JSON.parse(e)));
const done = got.find((e) => e.type === "session.completed" || e.type === "error");
log("session", { type: done.type, reason: done.reason, audio_seconds: done.audio_seconds,
  speakers: [...new Set(got.filter((e) => e.type === "transcript.final").map((e) => e.speaker))].length,
  finals: got.filter((e) => e.type === "transcript.final").length });
await page.waitForTimeout(1500);
for (const width of [1440, 768, 375]) {
  await page.setViewportSize({ width, height: 900 });
  await page.waitForTimeout(500);
  const over = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  await page.screenshot({ path: `${out}/lanes-${width}.png`, fullPage: true });
  log("shot", { width, overflow: over });
}
log("console-errors", errors);
await browser.close();
