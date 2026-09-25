// After control 321a03c: /dashboard/sessions hydrates without error, and the
// long transcript is reached and scrolled by keyboard alone.
import { homedir } from "node:os";
import { createRequire } from "node:module";
const require = createRequire("/home3/adnan/repos/SpeechRelay/speechrelay-play/package.json");
const { chromium } = require("@playwright/test");
const APP = "https://app.speechrelay.online";
const longId = process.argv[2];
const log = (k, v) => console.log(new Date().toISOString(), k, JSON.stringify(v));
const browser = await chromium.launch();
const context = await browser.newContext({ storageState: `${homedir()}/.cache/speechrelay-live/exempt-state.json`, timezoneId: "Asia/Singapore" });
const page = await context.newPage();
const errors = [];
page.on("pageerror", (e) => errors.push(e.message.slice(0, 60)));
const section = page.locator("section[aria-labelledby='session-history-heading']");
for (const width of [375, 768, 1440]) {
  await page.setViewportSize({ width, height: 900 });
  await page.goto(`${APP}/dashboard/sessions`, { waitUntil: "networkidle" });
  await page.waitForTimeout(1000);
  log("list", { width, errors: [...errors], first_time: await section.locator("time").first().innerText(), overflow_px: await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth) });
  await page.screenshot({ path: `history-fixed-${width}.png`, fullPage: true });
}
await page.setViewportSize({ width: 1440, height: 900 });
const row = section.locator("li", { has: page.locator(`[id='started-${longId}']`) });
await row.getByRole("button", { name: "Show transcript" }).focus();
await page.keyboard.press("Enter");
const pre = page.locator(`pre#transcript-${longId}`);
await pre.waitFor();
let tabs = 0;
while (!(await pre.evaluate((el) => el === document.activeElement)) && tabs < 10) { await page.keyboard.press("Tab"); tabs++; }
const before = await pre.evaluate((el) => el.scrollTop);
for (let n = 0; n < 3; n++) await page.keyboard.press("PageDown");
const after = await pre.evaluate((el) => el.scrollTop);
const ring = await pre.evaluate((el) => { const s = getComputedStyle(el); return `${s.outlineStyle} ${s.outlineWidth} ${s.outlineColor}`; });
log("transcript-keyboard", { tabs_from_hide_button: tabs, focused: tabs < 10, scrollTop: [before, after], ring, errors });
await page.screenshot({ path: "transcript-focused-1440.png" });
await browser.close();
