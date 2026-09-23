// Throwaway: #167 forced error boundary and retry on worktree builds that add a
// /force-error route (never committed). The route throws while
// window.__forceError is set; the test clears it before pressing "Try again",
// so recovery proves the retry re-renders the segment. Ports 3311-3314.
import { createRequire } from "node:module";
const require = createRequire("/home3/adnan/repos/SpeechRelay/speechrelay-play/package.json");
const { chromium } = require("@playwright/test");
const SITES = [["www", 3311], ["docs", 3312], ["play", 3313], ["control", 3314]];
const b = await chromium.launch();
for (const [name, port] of SITES) {
  for (const w of [375, 768, 1440]) {
    const ctx = await b.newContext({ viewport: { width: w, height: 900 } });
    await ctx.addInitScript(() => { window.__forceError = true; });
    const p = await ctx.newPage();
    await p.goto(`http://127.0.0.1:${port}/force-error`);
    const heading = p.getByRole("heading", { level: 1 });
    await heading.waitFor();
    const shown = await p.evaluate(() => ({
      h1: document.querySelector("main h1")?.textContent,
      body: [...document.querySelectorAll("main p")].map((e) => e.textContent.trim()).join(" / "),
      chrome: !!document.querySelector("header [aria-label=Site]") && !!document.querySelector("footer"),
      overflow: document.documentElement.scrollWidth - innerWidth,
      footerBottom: Math.round(document.querySelector("footer")?.getBoundingClientRect().bottom ?? -1),
    }));
    await p.screenshot({ path: `error-${name}-${w}.png`, fullPage: true });
    let line = `${name} ${w}: h1="${shown.h1}" chrome=${shown.chrome} overflow=${shown.overflow} footerBottom=${shown.footerBottom}`;
    if (w === 375) {
      line += `\n  copy: ${shown.body}`;
      // Retry by keyboard: Tab to "Try again", Enter.
      await p.evaluate(() => { window.__forceError = false; });
      let reached = false;
      for (let i = 0; i < 30; i++) {
        await p.keyboard.press("Tab");
        const t = await p.evaluate(() => {
          const e = document.activeElement;
          return `${e.textContent.trim()}|${getComputedStyle(e).outlineStyle}`;
        });
        if (t.startsWith("Try again|")) { reached = t; break; }
      }
      await p.keyboard.press("Enter");
      await p.getByRole("heading", { name: "Recovered after retry" }).waitFor({ timeout: 15000 }).then(() => (line += `\n  retry: focused ${reached}, Enter → "Recovered after retry"`), () => (line += `\n  retry: FAILED to recover (focused ${reached})`));
    }
    console.log(line);
    await ctx.close();
  }
}
await b.close();
