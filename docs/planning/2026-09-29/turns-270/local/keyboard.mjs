// #270: Tab from the page top to the conversation region, then scroll it with
// the keyboard. Fixture evidence on the local build.
import { createRequire } from "node:module";
const require = createRequire("/home3/adnan/repos/SpeechRelay/speechrelay-play/package.json");
const { chromium } = require("@playwright/test");
const [base, out] = process.argv.slice(2);
const browser = await chromium.launch();
const context = await browser.newContext();
await context.addCookies([{ name: "authjs.session-token", value: "review-session-token", url: base }]);
const page = await context.newPage();
await page.setViewportSize({ width: 375, height: 900 });
await page.goto(`${base}/dashboard/sessions/turns-new`, { waitUntil: "networkidle" });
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
console.log("tab-order", JSON.stringify(order));
const region = page.locator("[aria-label=Conversation]");
const top = async () => { await page.waitForTimeout(600); return region.evaluate((el) => el.scrollTop); };
const t0 = await top();
await page.keyboard.press("ArrowDown");
await page.keyboard.press("ArrowDown");
const t1 = await top();
await page.keyboard.press("End");
const t2 = await top();
console.log("scroll", JSON.stringify({ t0, afterArrows: t1, afterEnd: t2 }));
await page.screenshot({ path: `${out}/keyboard-region-end-375.png` });
await browser.close();
