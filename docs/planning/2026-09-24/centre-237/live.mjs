// #237's review gaps, live: /signout and /dashboard on app.speechrelay.online
// as the signed-in test user, at 375, 768 and 1440px. Never submits Sign out.
//
//   node live.mjs <state-dir> <out-dir>
// <state-dir>/state.json comes from ../storage-107/proof.mjs's login step.
import { createRequire } from "node:module";
const require = createRequire("/home3/adnan/repos/SpeechRelay/speechrelay-play/package.json");
const { chromium } = require("@playwright/test");

const [stateDir, out] = process.argv.slice(2);
const b = await chromium.launch();
for (const path of ["/signout", "/dashboard"]) {
  for (const w of [375, 768, 1440]) {
    const c = await b.newContext({ storageState: `${stateDir}/state.json`, viewport: { width: w, height: 900 } });
    const p = await c.newPage();
    const errors = [];
    p.on("console", (m) => m.type() === "error" && errors.push(m.text().slice(0, 120)));
    await p.goto(`https://app.speechrelay.online${path}`, { waitUntil: "networkidle" });
    const edges = await p.evaluate(() => {
      // The visible column of each region: the first child box with content.
      const box = (sel) => {
        const el = document.querySelector(sel);
        if (!el) return null;
        const inner = el.querySelector(":scope > *") ?? el;
        const r = inner.getBoundingClientRect();
        return [Math.round(r.left), Math.round(r.right)];
      };
      return {
        url: location.pathname, h1: document.querySelector("h1")?.textContent,
        header: box("header"), main: box("main"), footer: box("footer"),
        overflow: document.documentElement.scrollWidth > innerWidth,
      };
    });
    const stops = [];
    for (let i = 0; i < 40; i++) {
      await p.keyboard.press("Tab");
      const s = await p.evaluate(() => {
        const a = document.activeElement;
        if (!a || a === document.body) return null;
        const cs = getComputedStyle(a);
        return `${a.tagName}:${(a.textContent || a.getAttribute("aria-label") || "").trim().slice(0, 24)}|${cs.outlineStyle} ${cs.outlineWidth}`;
      });
      if (!s || stops.includes(s)) break;
      stops.push(s);
    }
    const noRing = stops.filter((s) => s.includes("|none"));
    await p.screenshot({ path: `${out}${path.replace("/", "-")}-${w}.png`, fullPage: true });
    console.log(path, w, JSON.stringify(edges), `stops=${stops.length} withoutRing=${JSON.stringify(noRing)} errors=${JSON.stringify(errors)}`);
    await c.close();
  }
}
await b.close();
