import { homedir } from "node:os";
import { createRequire } from "node:module";
const require = createRequire("/home3/adnan/repos/SpeechRelay/speechrelay-play/package.json");
const { chromium } = require("@playwright/test");
const id = process.argv[2];
const browser = await chromium.launch();
const context = await browser.newContext({ storageState: `${homedir()}/.cache/speechrelay-live/exempt-state.json`, viewport: { width: 1440, height: 900 } });
const page = await context.newPage();
await page.goto("https://app.speechrelay.online/dashboard/sessions", { waitUntil: "networkidle" });
await page.locator(`[id='started-${id}']`).locator("xpath=ancestor::li").getByRole("button", { name: "Show transcript" }).click();
const pre = page.locator(`pre#transcript-${id}`);
await pre.waitFor();
console.log(JSON.stringify(await pre.evaluate((el) => { const s = getComputedStyle(el); return { overflowY: s.overflowY, maxHeight: s.maxHeight, scrollHeight: el.scrollHeight, clientHeight: el.clientHeight }; })));
await pre.focus();
for (const key of ["ArrowDown", "PageDown", "Space", "End"]) {
  const [a, w] = [await pre.evaluate((el) => el.scrollTop), await page.evaluate(() => scrollY)];
  await page.keyboard.press(key); await page.waitForTimeout(400);
  console.log(key, JSON.stringify({ pre: [a, await pre.evaluate((el) => el.scrollTop)], window: [w, await page.evaluate(() => scrollY)], focused: await pre.evaluate((el) => el === document.activeElement) }));
}
await browser.close();
