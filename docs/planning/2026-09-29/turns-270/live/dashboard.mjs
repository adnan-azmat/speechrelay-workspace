// #268/#270 live: the stored session on production as its owner (exempt test
// user): the text and JSON downloads, the session page at 375/768/1440, the
// keyboard path into the transcript, and a comparison with play.txt, the
// playground's own download of the same session.
//
//   node dashboard.mjs <session-id> <out-dir>
import { readFileSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { createRequire } from "node:module";
const require = createRequire("/home3/adnan/repos/SpeechRelay/speechrelay-play/package.json");
const { chromium } = require("@playwright/test");
const [id, out] = process.argv.slice(2);
const APP = "https://app.speechrelay.online";
const log = (k, v) => console.log(new Date().toISOString(), k, JSON.stringify(v));
const state = `${process.env.LIVE_STATE_DIR ?? `${homedir()}/.cache/speechrelay-live`}/exempt-state.json`;
const browser = await chromium.launch();
const context = await browser.newContext({ storageState: state });
const text = await (await context.request.get(`${APP}/api/sessions/${id}/download`)).text();
const jsonl = await (await context.request.get(`${APP}/api/sessions/${id}/download?format=json`)).text();
writeFileSync(`${out}/control.txt`, text);
writeFileSync(`${out}/stored.jsonl`, jsonl);
const types = {};
for (const line of jsonl.split("\n").filter(Boolean)) {
  const t = JSON.parse(line).type;
  types[t] = (types[t] ?? 0) + 1;
}
log("stored-lines", types);
// Control prints each turn's start time; the playground prints none.
const untimed = text.replace(/^(.+?) \(\d+(?::\d\d)+\)$/gm, "$1");
const play = readFileSync(`${out}/play.txt`, "utf8").trim();
log("compare", { identical: untimed.trim() === play, controlChars: untimed.length, playChars: play.length });
if (untimed.trim() !== play) writeFileSync(`${out}/control-untimed.txt`, untimed);
const page = await context.newPage();
const errors = [];
page.on("console", (m) => m.type() === "error" && errors.push(m.text().slice(0, 200)));
for (const width of [375, 768, 1440]) {
  await page.setViewportSize({ width, height: 900 });
  await page.goto(`${APP}/dashboard/sessions/${id}`, { waitUntil: "networkidle" });
  const facts = await page.evaluate(() => ({
    overflow_px: document.documentElement.scrollWidth - document.documentElement.clientWidth,
    blocks: document.querySelector("[aria-label=Conversation] ol")?.children.length ?? 0,
    lanes: document.querySelectorAll("[aria-label=Conversation] ol > li > ul").length,
    wire_names: /speaker_\d/.test(document.body.innerText),
  }));
  log("detail", { width, ...facts });
  await page.screenshot({ path: `${out}/detail-${width}.png`, fullPage: true });
  await page.locator("section[aria-labelledby=session-transcript-heading]").screenshot({ path: `${out}/detail-transcript-${width}.png` });
}
await page.setViewportSize({ width: 1440, height: 900 });
await page.goto(`${APP}/dashboard/sessions/${id}`, { waitUntil: "networkidle" });
const order = [];
for (let i = 0; i < 30; i++) {
  await page.keyboard.press("Tab");
  const label = await page.evaluate(() => {
    const el = document.activeElement;
    return `${el.tagName}:${(el.getAttribute("aria-label") || el.textContent || "").trim().slice(0, 25)}|${getComputedStyle(el).outlineStyle}`;
  });
  order.push(label);
  if (label.startsWith("DIV:Conversation")) break;
}
log("tab-order", order);
await page.keyboard.press("End");
await page.waitForTimeout(600);
log("region-end-scroll", await page.locator("[aria-label=Conversation]").evaluate((el) => el.scrollTop));
log("console-errors", errors);
await browser.close();
