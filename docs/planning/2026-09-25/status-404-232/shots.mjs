// #232: the status 404 at three widths — footer at the viewport bottom, no
// page scroll, no stock text, and the way back reachable by keyboard.
import { createRequire } from "node:module";
const require = createRequire("/home3/adnan/repos/SpeechRelay/speechrelay-play/package.json");
const { chromium } = require("@playwright/test");
const out = process.argv[2];
const browser = await chromium.launch();
for (const [width, height] of [[375, 812], [768, 1024], [1440, 900]]) {
  const page = await browser.newPage({ viewport: { width, height } });
  const res = await page.goto("http://localhost:3471/no-such-page", { waitUntil: "networkidle" });
  const m = await page.evaluate(() => ({
    footerBottom: Math.round(document.querySelector("footer").getBoundingClientRect().bottom),
    viewport: innerHeight,
    scroll: document.documentElement.scrollHeight - innerHeight,
    scrollWidth: document.documentElement.scrollWidth,
    stock: document.body.innerText.includes("could not be found"),
    h1: document.querySelector("h1")?.innerText,
  }));
  await page.screenshot({ path: `${out}/404-${width}.png`, fullPage: true });
  // Tab from the top until the way back has focus; record the path.
  const stops = [];
  for (let i = 0; i < 20; i++) {
    await page.keyboard.press("Tab");
    const f = await page.evaluate(() => {
      const e = document.activeElement;
      const s = getComputedStyle(e);
      return { text: e.innerText?.trim().slice(0, 40), href: e.getAttribute("href"), outline: s.outlineStyle + " " + s.outlineWidth };
    });
    stops.push(f.text);
    if (f.text === "Back to the status page") {
      await page.screenshot({ path: `${out}/404-${width}-focus.png` });
      m.backFocus = { tabs: i + 1, href: f.href, outline: f.outline };
      break;
    }
  }
  m.tabStops = stops;
  console.log(JSON.stringify({ width, status: res.status(), ...m }));
  await page.close();
}
await browser.close();
