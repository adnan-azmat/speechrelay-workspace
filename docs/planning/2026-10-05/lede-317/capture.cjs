// Local production docs build only (next start on 127.0.0.1:3232); no network.
// usage: OUT=<dir> node capture.cjs   writes lede.json and /streaming screenshots
const {
  chromium,
} = require("../../../../speechrelay-play/node_modules/@playwright/test");
const fs = require("node:fs");
const out = process.env.OUT;
fs.mkdirSync(out, { recursive: true });
(async () => {
  const browser = await chromium.launch();
  const results = [];
  for (const width of [375, 768, 1440]) {
    const page = await browser.newPage({ reducedMotion: "reduce" });
    await page.setViewportSize({ width, height: 900 });
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.route("**/*", (r) =>
      new URL(r.request().url()).hostname === "127.0.0.1" ? r.continue() : r.abort(),
    );
    await page.goto("http://127.0.0.1:3232/streaming", { waitUntil: "networkidle" });
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({ path: `${out}/streaming-${width}-top.png` });
    const reading = await page.evaluate(() => {
      const lede = document.querySelector("h1 + p");
      const code = lede.querySelector("code");
      const s = code && getComputedStyle(code);
      return {
        ledeText: lede.textContent,
        hasBacktick: lede.textContent.includes("`"),
        code: code && { text: code.textContent, font: s.fontFamily, bg: s.backgroundColor },
        horizontalScroll: document.documentElement.scrollWidth > innerWidth,
      };
    });
    // Keyboard: the first Tab stops, which the change must leave as they were.
    const stops = [];
    for (let i = 0; i < 4; i += 1) {
      await page.keyboard.press("Tab");
      stops.push(
        await page.evaluate(() => {
          const a = document.activeElement;
          return `${a.tagName.toLowerCase()} ${(a.textContent || "").trim().slice(0, 30)} outline=${getComputedStyle(a).outlineStyle}`;
        }),
      );
    }
    results.push({ width, ...reading, tabStops: stops, errors });
    await page.close();
  }
  fs.writeFileSync(`${out}/lede.json`, JSON.stringify(results, null, 2));
  await browser.close();
  process.exit(0);
})();
