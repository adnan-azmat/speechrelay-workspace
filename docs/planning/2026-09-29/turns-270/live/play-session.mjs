// #268/#270 live (adapted from ux-267/live/play-session.mjs): one recorded
// playground session in a real browser as the exempt test user (saved storage
// state from `live.mjs login`). Saves what the playground showed: its own text
// download (play.txt), the result screen at 375/768/1440, and every worker
// frame (frames.jsonl, transcript text and ids only) for an offline replay.
//
//   node play-session.mjs <clip-with-5-s-lead-silence> <out-dir> [speech-seconds]
import { writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { createRequire } from "node:module";
const require = createRequire("/home3/adnan/repos/SpeechRelay/speechrelay-play/package.json");
const { chromium } = require("@playwright/test");

const [clip, out, seconds = "45"] = process.argv.slice(2);
const log = (k, v) => console.log(new Date().toISOString(), k, JSON.stringify(v));
const state = `${process.env.LIVE_STATE_DIR ?? `${homedir()}/.cache/speechrelay-live`}/exempt-state.json`;
const browser = await chromium.launch({ args: ["--use-fake-ui-for-media-stream", "--use-fake-device-for-media-stream",
  "--autoplay-policy=no-user-gesture-required", `--use-file-for-fake-audio-capture=${clip}%noloop`] });
const context = await browser.newContext({ storageState: state, viewport: { width: 1440, height: 900 } });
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
page.on("console", (m) => m.type() === "error" && log("console-error", m.text().slice(0, 200)));
const frames = () => page.evaluate(() => window.__got.map((e) => JSON.parse(e)));
const shoot = async (name) => {
  for (const [w, h] of [[1440, 900], [768, 1024], [375, 812]]) {
    await page.setViewportSize({ width: w, height: h });
    await page.screenshot({ path: `${out}/${name}-${w}.png`, fullPage: true });
  }
  await page.setViewportSize({ width: 1440, height: 900 });
};

await page.goto("https://play.speechrelay.online/", { waitUntil: "networkidle" });
await page.getByRole("button", { name: "Start microphone" }).click();
await page.waitForFunction(() => window.__got.some((e) => e.includes('"session.accepted"')), null, { timeout: 120000 });
const accepted = (await frames()).find((e) => e.type === "session.accepted");
log("accepted", { session_id: accepted.session_id });
writeFileSync(`${out}/session-id`, accepted.session_id);
await page.waitForTimeout(Number(seconds) * 1000);
await shoot("streaming");
await page.getByRole("button", { name: "Finish session" }).click();
await page.waitForFunction(() => window.__got.some((e) => e.includes('"session.completed"')), null, { timeout: 120000 });
await page.waitForTimeout(2000);
const all = await frames();
log("completed", {
  finals: all.filter((e) => e.type === "transcript.final").length,
  speakers: [...new Set(all.filter((e) => e.type === "transcript.final").map((e) => e.speaker))],
  completed: all.find((e) => e.type === "session.completed"),
});
log("result-text", (await page.locator("main").innerText()).replace(/\n{2,}/g, "\n").slice(0, 1200));
await shoot("result");
const [download] = await Promise.all([
  page.waitForEvent("download"),
  page.getByRole("button", { name: "Download transcript" }).click(),
]);
await download.saveAs(`${out}/play.txt`);
writeFileSync(`${out}/frames.jsonl`, all.map((e) => JSON.stringify(e)).join("\n") + "\n");
// Keyboard: from the transcript's actions to the history link.
const links = await page.locator("main a").evaluateAll((as) => as.map((a) => ({ text: a.textContent.trim(), href: a.getAttribute("href") })));
log("result-links", links.filter((l) => /dashboard/.test(l.href ?? "")));
await browser.close();
