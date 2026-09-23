import { createRequire } from "node:module";
const require = createRequire("/home3/adnan/repos/SpeechRelay/speechrelay-play/package.json");
const { chromium } = require("@playwright/test");
const out = process.argv[2];
const browser = await chromium.launch();
for (const width of [375, 768, 1440]) {
  const page = await browser.newPage({ viewport: { width, height: 900 } });
  await page.goto("http://127.0.0.1:3200/");
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  await page.screenshot({ path: `${out}/status-${width}.png`, fullPage: true });
  if (width === 1440 || width === 375) {
    const stops = [];
    for (let i = 0; i < 25; i++) {
      await page.keyboard.press("Tab");
      const s = await page.evaluate(() => {
        const e = document.activeElement;
        if (!e || e === document.body) return null;
        const cs = getComputedStyle(e);
        return `${e.tagName} "${(e.textContent||e.getAttribute("aria-label")||"").trim().slice(0,40)}" href=${e.getAttribute("href")} visible=${e.getBoundingClientRect().width>0} outline=${cs.outlineStyle}/${cs.outlineWidth}`;
      });
      if (!s || stops.includes(s)) break;
      stops.push(s);
      if (stops.length === 1) await page.screenshot({ path: `${out}/status-${width}-focus-first.png` });
    }
    console.log(width, "tab stops:\n  " + stops.join("\n  "));
  }
  console.log(width, "horizontal overflow px:", overflow);
  await page.close();
}
await browser.close();
