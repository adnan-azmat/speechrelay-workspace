// Throwaway: #185/#179/#167 evidence on local production builds served by `next start`.
// Usage: node chrome.mjs <out-dir>   (3301 www, 3302 docs, 3303 play, 3304 control, 3305 status)
import { createRequire } from "node:module";
const require = createRequire("/home3/adnan/repos/SpeechRelay/speechrelay-play/package.json");
const { chromium } = require("@playwright/test");
const out = process.argv[2];

const PAGES = [
  ["www", "http://127.0.0.1:3301/"],
  ["docs", "http://127.0.0.1:3302/"],
  ["play", "http://127.0.0.1:3303/"],
  ["control", "http://127.0.0.1:3304/signin"],
  ["status", "http://127.0.0.1:3305/"],
];

const links = (sel) =>
  [...document.querySelectorAll(sel)].map((a) => `${a.textContent.trim()}→${a.getAttribute("href")}`);

const b = await chromium.launch();
for (const w of [375, 768, 1440]) {
  const p = await b.newPage({ viewport: { width: w, height: 900 } });
  for (const [name, url] of PAGES) {
    await p.goto(url);
    const m = await p.evaluate(({ w }) => {
      const L = (sel) => [...document.querySelectorAll(sel)].map((a) => `${a.textContent.trim()}→${a.getAttribute("href")}`);
      const header = document.querySelector("header");
      const product = header.querySelector("nav:not([aria-label=Account])");
      const account = header.querySelector("nav[aria-label=Account]");
      const menuBtn = header.querySelector("button[aria-controls=site-menu]");
      return {
        overflow: document.documentElement.scrollWidth - innerWidth,
        productNav: `${product?.getAttribute("aria-label")}: ${L("header nav:not([aria-label=Account]) a").join(" ")}`,
        current: [...header.querySelectorAll("[aria-current]")].map((a) => `${a.textContent.trim()}=${a.getAttribute("aria-current")}`).join(" "),
        account: account ? L("header nav[aria-label=Account] a").join(" ") + (account.querySelector("form,button") ? " +signout-control" : "") : "none",
        menuButtonVisible: !!menuBtn && menuBtn.offsetParent !== null,
        footer: [...document.querySelectorAll("footer nav")].map((n) => `${n.getAttribute("aria-label")}: ${[...n.querySelectorAll("a")].map((a) => a.textContent.trim()).join(", ")}`).join(" | "),
      };
    }, { w });
    await p.screenshot({ path: `${out}/${name}-${w}.png`, fullPage: true });
    console.log(`${name} ${w} overflow=${m.overflow} menuButton=${m.menuButtonVisible}`);
    if (w !== 768) {
      console.log(`  nav ${m.productNav}\n  current ${m.current || "-"}\n  account ${m.account}\n  footer ${m.footer}`);
    }

    // #179: the mobile disclosure by keyboard only.
    if (m.menuButtonVisible) {
      let tabs = 0;
      while (tabs++ < 10) {
        await p.keyboard.press("Tab");
        if (await p.evaluate(() => document.activeElement?.getAttribute("aria-controls") === "site-menu")) break;
      }
      await p.keyboard.press("Enter");
      const opened = await p.evaluate(() => ({
        expanded: document.activeElement.getAttribute("aria-expanded"),
        panelVisible: document.getElementById("site-menu").getBoundingClientRect().height > 0,
      }));
      await p.screenshot({ path: `${out}/${name}-menu-open-${w}.png` });
      const walked = [];
      for (let i = 0; i < 3; i++) {
        await p.keyboard.press("Tab");
        walked.push(await p.evaluate(() => {
          const e = document.activeElement;
          const cs = getComputedStyle(e);
          return `${e.textContent.trim().slice(0, 16)}(${cs.outlineStyle} ${cs.outlineWidth})`;
        }));
      }
      await p.keyboard.press("Escape");
      const closed = await p.evaluate(() => ({
        focusOnButton: document.activeElement?.getAttribute("aria-controls") === "site-menu",
        expanded: document.querySelector("[aria-controls=site-menu]").getAttribute("aria-expanded"),
      }));
      console.log(`  menu: tabs-to-button=${tabs} open expanded=${opened.expanded} panel=${opened.panelVisible} | walked ${walked.join(", ")} | Escape expanded=${closed.expanded} focusReturned=${closed.focusOnButton}`);
    }
  }

  // #185: a short page keeps the footer at the viewport bottom; a 404 is the shortest page.
  for (const [name, url] of PAGES) {
    await p.goto(new URL("/no-such-page", url).href);
    const f = await p.evaluate(() => ({
      footerBottom: Math.round(document.querySelector("footer").getBoundingClientRect().bottom),
      scroll: document.documentElement.scrollHeight - innerHeight,
      h1: document.querySelector("h1")?.textContent.trim(),
      back: [...document.querySelectorAll("main a")].map((a) => a.textContent.trim()).join(", "),
      stock: document.body.innerText.includes("This page could not be found"),
    }));
    if (w !== 768) await p.screenshot({ path: `${out}/${name}-404-${w}.png`, fullPage: true });
    console.log(`404 ${name} ${w}: footerBottom=${f.footerBottom}/900 extraScroll=${f.scroll} h1="${f.h1}" way-back="${f.back}" stockText=${f.stock}`);
  }
  await p.close();
}
await b.close();
