// Throwaway: screenshots and a keyboard pass of docs pages on a local production build.
import { createRequire } from "node:module";
const require = createRequire("/home3/adnan/repos/SpeechRelay/speechrelay-play/package.json");
const { chromium } = require("@playwright/test");
const out = process.argv[2];
const pages = ["streaming", "quickstart", "errors", "limits", "endpoints"];
const b = await chromium.launch();
for (const w of [375, 768, 1440]) {
  const p = await b.newPage({ viewport: { width: w, height: 900 } });
  for (const pg of pages) {
    await p.goto(`http://127.0.0.1:3301/${pg}`);
    const over = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    const wide = await p.evaluate(() => [...document.querySelectorAll("pre")].filter(e => e.scrollWidth > e.clientWidth).length);
    await p.screenshot({ path: `${out}/${pg}-${w}.png`, fullPage: true });
    let stops = [], noOutline = 0;
    if (w === 375) {
      for (let i = 0; i < 80; i++) {
        await p.keyboard.press("Tab");
        const s = await p.evaluate(() => { const e = document.activeElement; const cs = getComputedStyle(e); return { t: (e.textContent||"").trim().slice(0,30), tag: e.tagName, o: cs.outlineStyle + " " + cs.outlineWidth }; });
        if (s.tag === "BODY") break;
        if (!s.o.startsWith("solid")) noOutline++;
        stops.push(s.tag + ":" + s.t);
      }
    }
    console.log(pg, w, "overflow", over, "scrolling-pre", wide, w === 375 ? `stops ${stops.length} noOutline ${noOutline} first ${stops.slice(0,3).join(" | ")}` : "");
  }
  await p.close();
}
await b.close();
