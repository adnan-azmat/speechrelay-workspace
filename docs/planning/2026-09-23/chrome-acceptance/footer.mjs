// Throwaway: #185 footer placement and routes. Usage: node footer.mjs <origin> <path>...
import { createRequire } from "node:module";
const require = createRequire("/home3/adnan/repos/SpeechRelay/speechrelay-play/package.json");
const { chromium } = require("@playwright/test");
const [, , base, ...paths] = process.argv;
const b = await chromium.launch();
for (const w of [375, 768, 1440]) {
  const p = await b.newPage({ viewport: { width: w, height: 900 } });
  for (const path of paths) {
    await p.goto(base + path);
    const f = await p.evaluate(() => {
      const names = (sel) => [...document.querySelectorAll(sel)].map((a) => `${a.textContent.trim()}→${a.getAttribute("href")}`);
      return {
        bottom: Math.round(document.querySelector("footer").getBoundingClientRect().bottom + scrollY),
        doc: document.documentElement.scrollHeight,
        overflow: document.documentElement.scrollWidth - innerWidth,
        access: names("footer nav[aria-label=Access] a").join(" "),
        legal: [...document.querySelectorAll("footer nav[aria-label=Legal] a")].map((a) => a.textContent.trim()).join(", "),
      };
    });
    console.log(`${base} ${w} ${path}: footerBottom=${f.bottom} docHeight=${f.doc} (viewport 900) overflow=${f.overflow} | access ${f.access} | legal ${f.legal}`);
  }
  await p.close();
}
await b.close();
