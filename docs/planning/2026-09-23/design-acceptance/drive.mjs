// Throwaway: #113/#114/#192 evidence on local production builds served by `next start`.
// Usage: node drive.mjs <out-dir>   (servers on 3301 www, 3302 docs, 3303 play, 3304 control)
import { createRequire } from "node:module";
const require = createRequire("/home3/adnan/repos/SpeechRelay/speechrelay-play/package.json");
const { chromium } = require("@playwright/test");
const out = process.argv[2];

const PAGES = [
  ["www-home", "http://127.0.0.1:3301/"],
  ["www-pricing", "http://127.0.0.1:3301/pricing"],
  ["docs-home", "http://127.0.0.1:3302/"],
  ["docs-streaming", "http://127.0.0.1:3302/streaming"],
  ["play-landing", "http://127.0.0.1:3303/"],
  ["control-signin", "http://127.0.0.1:3304/signin"],
  // #192 rendered states: control's danger and info messages.
  ["control-signin-error", "http://127.0.0.1:3304/signin?error=AccessDenied"],
  ["control-signin-deleted", "http://127.0.0.1:3304/signin?deleted=1"],
];

const b = await chromium.launch();
for (const w of [375, 768, 1440]) {
  const p = await b.newPage({ viewport: { width: w, height: 900 } });
  for (const [name, url] of PAGES) {
    await p.goto(url);
    const m = await p.evaluate(() => {
      const root = getComputedStyle(document.documentElement);
      const tok = (n) => root.getPropertyValue(n).trim();
      const mark = document.querySelector("header a");
      const h1 = document.querySelector("main h1");
      const h2 = document.querySelector("main h2");
      const main = document.querySelector("main");
      const inner = mark?.parentElement;
      const set = (e) => {
        if (!e) return null;
        const cs = getComputedStyle(e);
        return `${cs.fontSize}/${cs.fontWeight}/${cs.letterSpacing}/${cs.lineHeight}`;
      };
      const left = (e) => (e ? Math.round(e.getBoundingClientRect().left) : null);
      const state = [...document.querySelectorAll("[class*=error],[class*=notice],[class*=availabilityLabel]")]
        .slice(0, 2)
        .map((e) => `${e.className.split("_")[1] ?? e.className}:${getComputedStyle(e).color}/${getComputedStyle(e).borderInlineStartColor || getComputedStyle(e).borderColor}`);
      return {
        overflow: document.documentElement.scrollWidth - innerWidth,
        mark: left(mark), headerInner: left(inner), main: left(main), h1: left(h1),
        h1set: set(h1), h2set: set(h2),
        tokens: ["--text-display", "--text-3xl", "--text-2xl", "--weight-display", "--tracking-display", "--leading-display", "--layout-page", "--page-gutter", "--section-gap", "--color-danger", "--color-info", "--color-success"].map((n) => `${n}=${tok(n)}`).join(" "),
        mode: document.documentElement.dataset.mode ?? "paper",
        state,
      };
    });
    await p.screenshot({ path: `${out}/${name}-${w}.png`, fullPage: true });
    console.log(`${name} ${w} mode=${m.mode} overflow=${m.overflow} edges mark/header/main/h1=${m.mark}/${m.headerInner}/${m.main}/${m.h1} h1=${m.h1set} h2=${m.h2set}${m.state.length ? " state=" + m.state.join(" ; ") : ""}`);
    if (w === 1440 && !name.includes("-error") && !name.includes("-deleted")) console.log(`  tokens ${m.tokens}`);
    if (w === 375 && !name.includes("-error") && !name.includes("-deleted")) {
      const stops = [];
      let bad = 0;
      for (let i = 0; i < 60; i++) {
        await p.keyboard.press("Tab");
        const s = await p.evaluate(() => {
          const e = document.activeElement;
          if (!e || e === document.body) return null;
          const cs = getComputedStyle(e);
          return { t: `${e.tagName}:${(e.getAttribute("aria-label") || e.textContent || "").trim().slice(0, 24)}`, o: `${cs.outlineStyle} ${cs.outlineWidth}` };
        });
        if (!s || stops.includes(s.t)) break;
        if (!s.o.startsWith("solid")) bad++;
        stops.push(s.t);
      }
      console.log(`  tab stops=${stops.length} without-solid-outline=${bad} first: ${stops.slice(0, 4).join(" | ")}`);
    }
  }
  await p.close();
}
await b.close();
