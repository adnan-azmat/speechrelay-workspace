// Local production docs build only (next start on 127.0.0.1:3232); no network.
// usage: node capture.cjs <label>   writes positions-<label>.json and screenshots
const {
  chromium,
} = require("../../../../speechrelay-play/node_modules/@playwright/test");
const fs = require("node:fs");
const label = process.argv[2] ?? "run";
const out = process.env.OUT ?? `/tmp/claude-1079/docs-shots/${label}`;
fs.mkdirSync(out, { recursive: true });
const pages = [
  ["overview", "/"],
  ["quickstart", "/quickstart"],
  ["streaming", "/streaming"],
  ["errors", "/errors"],
];
(async () => {
  const browser = await chromium.launch();
  const results = [];
  for (const [name, path] of pages)
    // 320px is 1280px at 400% zoom, the reflow width.
    for (const width of [320, 375, 768, 1440]) {
      const page = await browser.newPage({ reducedMotion: "reduce" });
      await page.setViewportSize({ width, height: 900 });
      const errors = [];
      page.on("pageerror", (e) => errors.push(e.message));
      await page.route("**/*", (r) =>
        new URL(r.request().url()).hostname === "127.0.0.1"
          ? r.continue()
          : r.abort(),
      );
      await page.goto("http://127.0.0.1:3232" + path, {
        waitUntil: "networkidle",
      });
      await page.evaluate(() => document.fonts.ready);
      await page.screenshot({ path: `${out}/${name}-${width}-top.png` });
      await page.screenshot({
          path: `${out}/${name}-${width}-full.png`,
          fullPage: true,
        });
      const reading = await page.evaluate(() => {
        const top = (s) => {
          const e = document.querySelector(s);
          return e ? Math.round(e.getBoundingClientRect().top) : null;
        };
        const main = document.querySelector("main");
        const firstText = main.querySelector("article p, article ul, article ol");
        return {
          headerBottom: Math.round(
            document.querySelector("header").getBoundingClientRect().bottom,
          ),
          topics: top("main summary"),
          h1: top("main h1"),
          firstBody: firstText
            ? Math.round(firstText.getBoundingClientRect().top)
            : null,
          firstH2: top("main h2"),
          firstCode: top("main pre"),
          overflow: document.documentElement.scrollWidth > innerWidth,
          height: document.documentElement.scrollHeight,
        };
      });
      reading.name = name;
      reading.width = width;
      reading.errors = errors;
      // Keyboard: the skip link comes first, and the topics disclosure opens
      // and closes from the keyboard where it is shown.
      await page.keyboard.press("Tab");
      reading.firstTab = await page.evaluate(() =>
        document.activeElement.textContent.trim().slice(0, 40),
      );
      const summary = page.locator("main summary").first();
      if ((await summary.count()) && (await summary.isVisible())) {
        await summary.focus();
        reading.summaryOutline = await summary.evaluate(
          (e) => getComputedStyle(e).outlineStyle + " " + getComputedStyle(e).outlineWidth,
        );
        await page.keyboard.press("Enter");
        reading.topicsOpened = await page
          .locator("main details")
          .first()
          .evaluate((e) => e.open);
        await page.screenshot({ path: `${out}/${name}-${width}-topics.png` });
        await page.keyboard.press("Enter");
        reading.topicsClosed = await page
          .locator("main details")
          .first()
          .evaluate((e) => !e.open);
      }
      results.push(reading);
      await page.close();
    }
  fs.writeFileSync(
    `${__dirname}/positions-${label}.json`,
    JSON.stringify(results, null, 1) + "\n",
  );
  for (const r of results)
    console.log(
      r.name.padEnd(10),
      String(r.width).padStart(4),
      `hdr ${r.headerBottom} topics ${r.topics} h1 ${r.h1} body ${r.firstBody} h2 ${r.firstH2} pre ${r.firstCode} overflow ${r.overflow} errors ${r.errors.length} tab "${r.firstTab}" topicsKbd ${r.topicsOpened ?? "-"}/${r.topicsClosed ?? "-"} ${r.summaryOutline ?? ""}`,
    );
  await browser.close();
  process.exit(0);
})();
