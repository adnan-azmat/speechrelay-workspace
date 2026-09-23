// Throwaway: wordmark vs h1 left edges, and which "error"-class elements control's plain sign-in renders.
import { createRequire } from "node:module";
const require = createRequire("/home3/adnan/repos/SpeechRelay/speechrelay-play/package.json");
const { chromium } = require("@playwright/test");
const b = await chromium.launch();
for (const w of [375, 768, 1440]) {
  const p = await b.newPage({ viewport: { width: w, height: 900 } });
  for (const [n, u] of [["www", "http://127.0.0.1:3301/"], ["docs", "http://127.0.0.1:3302/streaming"], ["play", "http://127.0.0.1:3303/"], ["control", "http://127.0.0.1:3304/signin"]]) {
    await p.goto(u);
    const r = await p.evaluate(() => {
      const mark = [...document.querySelectorAll("header a")].find((a) => a.getAttribute("href") !== "#main" && /SpeechRelay/.test(a.textContent + (a.getAttribute("aria-label") ?? "")));
      const h1 = document.querySelector("main h1");
      const errs = [...document.querySelectorAll("[class*=error]")].map((e) => `${e.tagName}.${e.className} visible=${!!e.offsetParent} "${e.textContent.trim().slice(0, 40)}"`);
      return { mark: Math.round(mark.getBoundingClientRect().left), h1: Math.round(h1.getBoundingClientRect().left), errs };
    });
    console.log(n, w, "wordmark", r.mark, "h1", r.h1, n === "control" ? r.errs.join(" | ") : "");
  }
  await p.close();
}
await b.close();
