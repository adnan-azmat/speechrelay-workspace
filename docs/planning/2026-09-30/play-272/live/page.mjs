// #272/#273 on production: a stored session's page as its owner (exempt test
// user, saved state). Screenshots at 375/768/1440, the turn controls, a seek,
// then a pause past the 60 s signed link and a second seek, which must re-sign
// (a new audio request with `signed=`) and play from its target.
//
//   node page.mjs <session-id> <out-dir> [--seek]
import { writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { createRequire } from "node:module";
const require = createRequire("/home3/adnan/repos/SpeechRelay/speechrelay-play/package.json");
const { chromium } = require("@playwright/test");
const [id, out, seek] = process.argv.slice(2);
const APP = "https://app.speechrelay.online";
const state = `${process.env.LIVE_STATE_DIR ?? `${homedir()}/.cache/speechrelay-live`}/exempt-state.json`;
const log = (k, v) => console.log(new Date().toISOString(), k, JSON.stringify(v));
const browser = await chromium.launch({ args: ["--autoplay-policy=no-user-gesture-required"] });
const context = await browser.newContext({ storageState: state });
const page = await context.newPage();
const errors = [];
const audio = [];
page.on("pageerror", (e) => errors.push(e.message));
page.on("console", (m) => m.type() === "error" && errors.push(m.text().slice(0, 160)));
page.on("request", (r) => r.url().includes("format=audio") && audio.push({ at: new Date().toISOString(), signed: r.url().includes("signed=") }));
for (const width of [375, 768, 1440]) {
  await page.setViewportSize({ width, height: 900 });
  await page.goto(`${APP}/dashboard/sessions/${id}`, { waitUntil: "networkidle" });
  const facts = await page.evaluate(() => ({
    overflow_px: document.documentElement.scrollWidth - document.documentElement.clientWidth,
    blocks: document.querySelector("[aria-label=Conversation] ol")?.children.length ?? 0,
    lanes: document.querySelectorAll("[aria-label=Conversation] li > ul").length,
    controls: [...document.querySelectorAll("[aria-label=Conversation] button")].map((b) => b.getAttribute("aria-label")),
    wire_names: /speaker_\d/.test(document.body.innerText),
  }));
  log("page", { width, ...facts, controls: facts.controls.slice(0, 4), control_count: facts.controls.length });
  await page.screenshot({ path: `${out}/page-${width}.png`, fullPage: true });
}
if (seek) {
  const player = page.locator("#session-audio");
  const press = async (label) => {
    await page.getByRole("button", { name: label }).first().click();
    await page.waitForFunction(() => { const a = document.getElementById("session-audio"); return !a.paused && a.readyState >= 3 && a.currentTime > 0; }, null, { timeout: 60000 });
    const at = await player.evaluate((a) => +a.currentTime.toFixed(3));
    await player.evaluate((a) => a.pause());
    return at;
  };
  const labels = await page.evaluate(() => [...document.querySelectorAll("[aria-label=Conversation] button")].map((b) => b.getAttribute("aria-label")));
  const targets = await page.evaluate(() => null);
  const first = labels[1];
  log("seek", { label: first, played_from: await press(first), audio_requests: audio.length });
  await page.waitForTimeout(75_000);
  const before = audio.length;
  const later = labels.at(-3);
  log("seek-after-expiry", { label: later, played_from: await press(later), new_requests: audio.slice(before) });
  // Keyboard: Tab to the first turn time and press Enter.
  await page.goto(`${APP}/dashboard/sessions/${id}`, { waitUntil: "networkidle" });
  let label = null;
  for (let i = 0; i < 40 && !label?.startsWith("Play from"); i++) {
    await page.keyboard.press("Tab");
    label = await page.evaluate(() => document.activeElement.getAttribute("aria-label"));
  }
  await page.keyboard.press("Enter");
  await page.waitForFunction(() => !document.getElementById("session-audio").paused, null, { timeout: 60000 });
  log("keyboard", { focused: label, playing: true, focus_kept: await page.evaluate(() => document.activeElement.getAttribute("aria-label")) });
}
log("errors", errors);
await browser.close();
