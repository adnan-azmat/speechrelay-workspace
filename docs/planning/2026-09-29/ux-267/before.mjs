// Production as it stands, before #267's changes: history and one session's
// detail at 375/768/1440, as the exempt test user. Read-only (no delete).
import { homedir } from "node:os";
import { createRequire } from "node:module";
const require = createRequire("/home3/adnan/repos/SpeechRelay/speechrelay-play/package.json");
const { chromium } = require("@playwright/test");
const APP = "https://app.speechrelay.online";
const out = process.argv[2];
const state = `${homedir()}/.cache/speechrelay-live/exempt-state.json`;
const log = (k, v) => console.log(new Date().toISOString(), k, JSON.stringify(v));
const browser = await chromium.launch();
const page = await (await browser.newContext({ storageState: state })).newPage();
const overflow = () => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
let detail = null;
for (const width of [375, 768, 1440]) {
  await page.setViewportSize({ width, height: 900 });
  await page.goto(`${APP}/dashboard/sessions`, { waitUntil: "networkidle" });
  await page.getByRole("button", { name: /Check again/ }).waitFor({ timeout: 60000 });
  const rows = page.locator("section[aria-labelledby='session-history-heading'] li");
  log("history", { width, overflow_px: await overflow(), rows: await rows.count() });
  await page.screenshot({ path: `${out}/history-${width}.png`, fullPage: false });
  detail ??= await rows.first().locator("a").first().getAttribute("href");
}
if (detail) {
  for (const width of [375, 768, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto(`${APP}${detail}`, { waitUntil: "networkidle" });
    log("detail", { width, overflow_px: await overflow(), h1: await page.locator("h1").innerText() });
    await page.screenshot({ path: `${out}/detail-${width}.png`, fullPage: true });
  }
  // The inline transcript toggle on the list.
  await page.goto(`${APP}/dashboard/sessions`, { waitUntil: "networkidle" });
  await page.getByRole("button", { name: "Show transcript" }).first().click();
  await page.locator("pre").first().waitFor({ timeout: 20000 });
  log("inline-transcript-first-line", (await page.locator("pre").first().innerText()).split("\n")[0].slice(0, 80));
  await page.screenshot({ path: `${out}/history-transcript-1440.png`, fullPage: false });
}
await browser.close();
