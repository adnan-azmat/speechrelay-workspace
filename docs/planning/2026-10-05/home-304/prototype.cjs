// Proposal renders for #304 on the local production www build (127.0.0.1:3241).
// Each option is CSS injected into the current home page; no source changed.
// usage: OUT=<dir> node prototype.cjs
const { chromium } = require("../../../../speechrelay-play/node_modules/@playwright/test");
const fs = require("node:fs");
const out = process.env.OUT;
fs.mkdirSync(out, { recursive: true });
const HERO = "section[aria-labelledby=hero-heading]";
const OPTIONS = {
  current: "",
  // Two columns inside today's 68ch paper column.
  inColumn: `@media (min-width: 48rem) {
    ${HERO} { grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); column-gap: var(--space-6); align-items: start; }
    ${HERO} > p:last-child { grid-column: 1 / -1; }
  }`,
  // The home page takes the documented wide width, chrome included, and the
  // sections below keep the prose measure.
  wideHome: `@media (min-width: 64rem) {
    :root { --layout-page: var(--layout-wide); }
    ${HERO} { grid-template-columns: minmax(0, 5fr) minmax(0, 7fr); column-gap: var(--space-8); align-items: center; }
    ${HERO} > p:last-child { grid-column: 1 / -1; margin-top: 0; }
    section[aria-labelledby=what-it-does] { max-width: var(--measure); }
  }`,
};
(async () => {
  const browser = await chromium.launch();
  const report = [];
  for (const [name, css] of Object.entries(OPTIONS))
    for (const width of [768, 1024, 1440]) {
      const page = await browser.newPage({ reducedMotion: "reduce" });
      await page.setViewportSize({ width, height: 900 });
      await page.route("**/*", (r) => new URL(r.request().url()).hostname === "127.0.0.1" ? r.continue() : r.abort());
      await page.goto("http://127.0.0.1:3241/", { waitUntil: "networkidle" });
      if (css) await page.addStyleTag({ content: css });
      await page.evaluate(() => document.fonts.ready);
      await page.screenshot({ path: `${out}/${name}-${width}.png` });
      report.push({ name, width, ...(await page.evaluate((hero) => {
        const box = (e) => { const b = e.getBoundingClientRect(); return [Math.round(b.left), Math.round(b.top), Math.round(b.width), Math.round(b.height)]; };
        const h = document.querySelector(hero);
        const lanes = [...h.querySelectorAll("[data-speaker]")].map((e) => Math.round(e.getBoundingClientRect().width));
        return { intro: box(h.children[0]), replay: box(h.children[1]), laneWidths: lanes, scroll: document.documentElement.scrollWidth > innerWidth };
      }, HERO)) });
      await page.close();
    }
  fs.writeFileSync(`${out}/prototype.json`, JSON.stringify(report, null, 1));
  await browser.close();
  process.exit(0);
})();
