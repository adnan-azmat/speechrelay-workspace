// Live check of #324, #325 and #326 on app.speechrelay.online as the exempt
// test user. Read-only: the delete question is opened and dismissed, never
// confirmed.  node verify.mjs <out>
import { homedir } from "node:os";
import { createRequire } from "node:module";
const require = createRequire("/home3/adnan/repos/SpeechRelay/speechrelay-play/package.json");
const { chromium } = require("@playwright/test");

const out = process.argv[2] ?? ".";
const APP = "https://app.speechrelay.online";
const state = `${process.env.LIVE_STATE_DIR ?? `${homedir()}/.cache/speechrelay-live`}/exempt-state.json`;
const log = (k, v) => console.log(new Date().toISOString(), k, JSON.stringify(v));
const browser = await chromium.launch();
const shoot = async (page, name) => {
  for (const [w, h] of [[1440, 900], [768, 1024], [375, 812]]) {
    await page.setViewportSize({ width: w, height: h });
    await page.waitForTimeout(300);
    await page.screenshot({ path: `${out}/${name}-${w}.png`, fullPage: true });
  }
  await page.setViewportSize({ width: 1440, height: 900 });
};
const focused = (page) => page.evaluate(() => document.activeElement?.textContent?.trim());

// #324 in two reader zones.
for (const timezoneId of ["Asia/Singapore", "UTC"]) {
  const ctx = await browser.newContext({ storageState: state, timezoneId, viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  await page.goto(`${APP}/dashboard/usage`, { waitUntil: "networkidle" });
  await page.waitForTimeout(500);
  log("usage-as-of", { timezoneId, text: (await page.locator("main").innerText()).match(/As of [^\n]*/)?.[0] });
  if (timezoneId === "Asia/Singapore") await shoot(page, "324-usage");
  await ctx.close();
}

const ctx = await browser.newContext({ storageState: state, timezoneId: "Asia/Singapore", viewport: { width: 1440, height: 900 } });
const page = await ctx.newPage();
page.on("console", (m) => m.type() === "error" && log("console-error", m.text().slice(0, 200)));

// #325 on the list and on a recording's page, by keyboard.
await page.goto(`${APP}/dashboard/sessions`, { waitUntil: "networkidle" });
const main = await page.locator("main").innerText();
log("recordings", { deleteRecording: (main.match(/Delete recording/g) ?? []).length, deleteSession: (main.match(/Delete session/g) ?? []).length });
const first = page.getByRole("button", { name: "Delete recording" }).first();
await first.focus();
await page.keyboard.press("Enter");
await page.waitForTimeout(300);
log("list-question", { prompt: (await page.locator("main").innerText()).match(/Delete this [^\n]*/)?.[0], focused: await focused(page) });
await shoot(page, "325-list-question");
await page.keyboard.press("Escape");
log("list-escape", { focused: await focused(page) });

const id = (await page.locator("[id^=recording-]").first().getAttribute("id")).replace("recording-", "");
await page.goto(`${APP}/dashboard/sessions/${id}`, { waitUntil: "networkidle" });
const del = page.getByRole("button", { name: "Delete recording" });
await del.focus();
await page.keyboard.press("Enter");
await page.waitForTimeout(300);
log("page-question", { prompt: (await page.locator("main").innerText()).match(/Delete this [^\n]*/)?.[0], focused: await focused(page) });
await shoot(page, "325-page-question");
await page.keyboard.press("Escape");
log("page-escape", { focused: await focused(page) });

// #326.
await page.goto(`${APP}/dashboard/settings`, { waitUntil: "networkidle" });
log("settings", { sentence: (await page.locator("main").innerText()).match(/Choose Delete account[^\n]*/)?.[0] });
await shoot(page, "326-settings");

await browser.close();
process.exit(0);
