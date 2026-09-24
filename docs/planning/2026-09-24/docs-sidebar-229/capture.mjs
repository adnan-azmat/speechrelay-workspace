// #229 evidence: a local production build (next start) of speechrelay-docs,
// at 375, 768 and 1440 px. Screenshots, horizontal overflow, the disclosure's
// initial state, sidebar stickiness, and the Tab order from the top.
//   node capture.mjs <base-url> <out-dir>
import { createRequire } from "node:module";
import { writeFileSync } from "node:fs";
const require = createRequire("/home3/adnan/repos/SpeechRelay/speechrelay-play/package.json");
const { chromium } = require("@playwright/test");
const [base, out] = process.argv.slice(2);
const report = {};
const browser = await chromium.launch();
for (const [w, h] of [[375, 812], [768, 1024], [1024, 768], [1440, 900]]) {
  const page = await browser.newPage({ viewport: { width: w, height: h } });
  const r = (report[w] = {});
  for (const path of ["/streaming", "/pricing"]) {
    await page.goto(base + path, { waitUntil: "networkidle" });
    await page.screenshot({ path: `${out}/${w}${path.replace("/", "-")}.png` });
    r[path] = await page.evaluate(() => {
      const d = document.querySelector('nav[aria-label="Documentation"] details');
      const nav = document.querySelector('nav[aria-label="Documentation"]');
      const header = document.querySelector("header");
      return {
        overflow: document.documentElement.scrollWidth > innerWidth,
        disclosure_open: d?.open ?? null,
        summary_visible: getComputedStyle(d.querySelector("summary")).display !== "none",
        topics_in_header: !!header.querySelector('nav[aria-label="Documentation"]'),
        nav_position: getComputedStyle(nav).position,
        header_height: Math.round(header.getBoundingClientRect().height),
        h1_top: Math.round(document.querySelector("h1").getBoundingClientRect().top),
      };
    });
  }
  // Sticky: scroll the long streaming page and see whether the sidebar stays.
  await page.goto(base + "/streaming", { waitUntil: "networkidle" });
  await page.mouse.wheel(0, 2500);
  await page.waitForTimeout(300);
  r.nav_top_after_scroll = await page.evaluate(() =>
    Math.round(document.querySelector('nav[aria-label="Documentation"]').getBoundingClientRect().top));
  await page.screenshot({ path: `${out}/${w}-streaming-scrolled.png` });
  await page.goto(base + "/streaming", { waitUntil: "networkidle" });
  const order = [];
  for (let i = 0; i < 22; i++) {
    await page.keyboard.press("Tab");
    order.push(await page.evaluate(() => {
      const e = document.activeElement, s = getComputedStyle(e);
      const where = e.closest("header") ? "header" : e.closest('nav[aria-label="Documentation"]') ? "topics" : e.closest("article, .docs-article") ? "article" : "other";
      return `${where}:${(e.textContent || "").trim().slice(0, 22)}:${s.outlineStyle}`;
    }));
    if (i === 5) await page.screenshot({ path: `${out}/${w}-focus.png` });
  }
  r.tab_order = order;
  // Narrow: open the disclosure with the keyboard and close it with Escape.
  if (w < 1024) {
    await page.locator("summary").focus();
    await page.keyboard.press("Enter");
    r.enter_opens = await page.evaluate(() => document.querySelector("details").open);
    await page.screenshot({ path: `${out}/${w}-topics-open.png`, fullPage: false });
    await page.keyboard.press("Tab");
    await page.keyboard.press("Escape");
    r.escape_closes_and_returns = await page.evaluate(() =>
      !document.querySelector("details").open && document.activeElement.tagName === "SUMMARY");
  }
  await page.close();
}
await browser.close();
writeFileSync(`${out}/report.json`, JSON.stringify(report, null, 1));
for (const [w, r] of Object.entries(report)) console.log(w, JSON.stringify({ ...r, tab_order: r.tab_order.slice(0, 14) }));
