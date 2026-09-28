// #257: the changed docs pages at 375/768/1440 with overflow, the new copy,
// the first Tab stop and console errors. Run with play's pinned Playwright.
import { createRequire } from "node:module";
const require = createRequire("/home3/adnan/repos/SpeechRelay/speechrelay-play/package.json");
const { chromium } = require("@playwright/test");
const out = new URL(".", import.meta.url).pathname;
const PAGES = { "/streaming": "HEAT4, the one served", "/authentication": "speakers_8", "/limits": "from 1 to 8 on HEAT4" };
const browser = await chromium.launch();
for (const [route, needle] of Object.entries(PAGES)) {
  for (const width of [375, 768, 1440]) {
    const page = await browser.newPage();
    await page.setViewportSize({ width, height: 900 });
    const errors = [];
    page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
    await page.goto(`http://localhost:3217${route}`, { waitUntil: "networkidle" });
    const el = page.getByText(needle, { exact: false }).first();
    await el.scrollIntoViewIfNeeded();
    await page.screenshot({ path: `${out}${route.slice(1)}-${width}.png` });
    const over = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    await page.keyboard.press("Tab");
    const focus = await page.evaluate(() => [document.activeElement.textContent.trim().slice(0, 30), getComputedStyle(document.activeElement).outlineStyle]);
    console.log(route, width, (await el.isVisible()) ? "found" : "MISSING", "overflow", over, "tab1", focus, "errors", errors);
    await page.close();
  }
}
await browser.close();
