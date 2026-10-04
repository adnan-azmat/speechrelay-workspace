// Local production pages and component fixtures; no live account or worker.
const {
  chromium,
} = require("../../../../speechrelay-play/node_modules/@playwright/test");
const fs = require("node:fs");
const folder = __dirname;
const out = "/tmp/sr-additional-evaluation";
fs.mkdirSync(out, { recursive: true });
(async () => {
  const browser = await chromium.launch();
  const results = [];
  for (const [name, url] of [
    ["docs-quickstart", "http://127.0.0.1:3232/quickstart"],
    ["history-empty", "http://127.0.0.1:3235/?page=history"],
    ["retention-loaded", "http://127.0.0.1:3235/"],
    ["usage-expired", "http://127.0.0.1:3237/"],
  ])
    for (const width of [375, 768, 1440]) {
      const page = await browser.newPage({
        viewport: { width, height: 900 },
        reducedMotion: "reduce",
      });
      const errors = [];
      page.on("pageerror", (e) => errors.push(e.message));
      await page.route("**/*", (r) =>
        new URL(r.request().url()).hostname === "127.0.0.1"
          ? r.continue()
          : r.abort(),
      );
      await page.goto(url, { waitUntil: "networkidle" });
      await page.evaluate(() => document.fonts.ready);
      await page.screenshot({
        path: `${out}/${name}-${width}.png`,
        fullPage: true,
      });
      const reading = {
        name,
        width,
        overflow: await page.evaluate(
          () => document.documentElement.scrollWidth > innerWidth,
        ),
        text: await page.locator("main").innerText(),
        errors,
      };
      if (name === "docs-quickstart") {
        reading.positions = await page.evaluate(() => ({
          headerBottom: document.querySelector("header").getBoundingClientRect()
            .bottom,
          topics: document.querySelector("summary").getBoundingClientRect().top,
          h1: document.querySelector("h1").getBoundingClientRect().top,
          firstH2: document.querySelector("h2").getBoundingClientRect().top,
          firstCode: document.querySelector("pre").getBoundingClientRect().top,
        }));
        const summary = page.locator("summary").first();
        if (await summary.isVisible()) {
          await summary.focus();
          await page.keyboard.press("Enter");
          reading.topicsOpened = await page
            .locator("details")
            .first()
            .evaluate((e) => e.open);
          await page.keyboard.press("Enter");
          reading.topicsClosed = await page
            .locator("details")
            .first()
            .evaluate((e) => !e.open);
          reading.focusOutline = await summary.evaluate(
            (e) => getComputedStyle(e).outlineWidth,
          );
        }
      }
      if (name === "retention-loaded")
        reading.order = await page
          .locator("section")
          .first()
          .locator("button,select")
          .evaluateAll((els) =>
            els.map((e) => ({
              tag: e.tagName,
              text: e.textContent.trim(),
              value: e.value,
            })),
          );
      if (name === "history-empty")
        reading.destinations = await page
          .locator("main a")
          .evaluateAll((els) =>
            els.map((e) => ({
              text: e.textContent,
              href: e.getAttribute("href"),
            })),
          );
      results.push(reading);
      await page.close();
    }
  const revoked = await browser.newPage();
  await revoked.goto("http://127.0.0.1:3237/?revoked=1", {
    waitUntil: "networkidle",
  });
  results.push({
    name: "usage-revoked-unlimited",
    text: await revoked.locator("main").innerText(),
  });
  await revoked.close();
  for (const path of ["/", "/pricing", "/waitlist"]) {
    const page = await browser.newPage();
    await page.goto("http://127.0.0.1:3231" + path, {
      waitUntil: "networkidle",
    });
    results.push({
      name: "marketing-language-" + path,
      text: await page.locator("main").innerText(),
    });
    await page.close();
  }
  await browser.close();
  fs.writeFileSync(
    folder + "/browser-results.json",
    JSON.stringify(results, null, 2) + "\n",
  );
  console.log(
    JSON.stringify(
      results.map(
        ({
          name,
          width,
          positions,
          overflow,
          errors,
          topicsOpened,
          topicsClosed,
        }) => ({
          name,
          width,
          positions,
          overflow,
          errors,
          topicsOpened,
          topicsClosed,
        }),
      ),
      null,
      2,
    ),
  );
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
