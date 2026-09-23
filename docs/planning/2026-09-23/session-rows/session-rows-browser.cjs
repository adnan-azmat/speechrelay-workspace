// Renders the history fixture at 375/768/1440px for #224: every #215 state,
// session row heights, keyboard order through one row's actions, and the
// worst-case row values under a long time-zone name. Fixture evidence only.
// Usage: node session-rows-browser.cjs <fixture dir>
const { chromium, expect } = require("/home3/adnan/repos/SpeechRelay/speechrelay-play/node_modules/@playwright/test");
const fs = require("fs");
const http = require("http");
const path = require("path");
const dir = process.argv[2];
const out = __dirname;
const types = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".woff2": "font/woff2" };
const server = http.createServer((req, res) => {
  const pathname = new URL(req.url, "http://x").pathname;
  const file = path.join(dir, pathname === "/" ? "index.html" : pathname);
  if (!file.startsWith(dir) || !fs.existsSync(file)) return res.writeHead(404).end();
  res.writeHead(200, { "content-type": types[path.extname(file)] || "application/octet-stream" }).end(fs.readFileSync(file));
});
const states = ["loading", "partial-rows", "partial-empty", "retry", "complete-empty", "legacy-empty", "failure", "expired-auth", "storage-off", "worst-rows"];
const rowCounts = { "partial-rows": 2, retry: 1, failure: 2, "expired-auth": 1, "worst-rows": 4 };
(async () => {
  await new Promise((r) => server.listen(0, "127.0.0.1", r));
  const base = `http://127.0.0.1:${server.address().port}/`;
  const browser = await chromium.launch({ headless: true });
  const results = [];
  for (const width of [375, 768, 1440]) {
    const context = await browser.newContext({ viewport: { width, height: 900 }, reducedMotion: "reduce", timezoneId: "America/Argentina/Buenos_Aires" });
    const page = await context.newPage();
    const errors = [];
    page.on("pageerror", (e) => errors.push(String(e)));
    for (const state of states) {
      await page.goto(`${base}?scenario=${state}${state === "storage-off" ? "&storage=off" : ""}`);
      const section = page.locator('section[aria-labelledby="session-history-heading"]');
      const rows = section.getByRole("listitem");
      const check = section.getByRole("button", { name: /^(Check again|Checking…)$/ });
      if (state === "loading") await expect(section.getByRole("status")).toHaveText("Loading session history…");
      if (state === "storage-off") {
        await expect(section).toContainText("Playground sessions are not saved today");
        await expect(check).toHaveCount(0);
      }
      if (state === "complete-empty") await expect(section).toContainText("No sessions stored yet.");
      if (state === "legacy-empty") {
        await expect(section).not.toContainText("No sessions stored yet");
        await expect(section).toContainText("Session history is still being checked. Check again to look for more sessions.");
      }
      if (state === "partial-empty") await expect(section).toContainText("Session history is still being checked.");
      if (state === "retry") await expect(section).toContainText("Some sessions could not be checked. Try again later.");
      if (state === "partial-rows") await expect(section).toContainText("Showing sessions found so far. Check again to look for more.");
      await expect(rows).toHaveCount(rowCounts[state] ?? 0);
      await expect(section.locator("table")).toHaveCount(0);
      await page.screenshot({ path: `${out}/rows-${state}-${width}.png`, fullPage: true });
      const record = {
        width,
        state,
        overflow: await page.evaluate(() => document.documentElement.scrollWidth > innerWidth),
        rowHeights: await rows.evaluateAll((items) => items.map((item) => Math.round(item.getBoundingClientRect().height))),
      };
      if (rowCounts[state]) {
        // The first row's controls, reached with Tab alone, in visual order.
        const first = rows.first();
        const controls = first.locator("a, button");
        const names = await controls.evaluateAll((items) => items.map((item) => item.textContent.trim()));
        await first.getByRole("link").first().focus();
        const order = [];
        for (let index = 0; index < names.length; index++) {
          order.push(await page.evaluate(() => document.activeElement.textContent.trim()));
          const box = await page.evaluate(() => { const r = document.activeElement.getBoundingClientRect(); return { top: Math.round(r.top), left: Math.round(r.left) }; });
          const ring = await page.evaluate(() => getComputedStyle(document.activeElement).outlineStyle);
          if (ring === "none") throw new Error(`no focus ring on ${order.at(-1)} at ${width}`);
          order[order.length - 1] += ` @${box.top},${box.left}`;
          await page.keyboard.press("Tab");
        }
        record.firstRowTabOrder = order;
        if (order.map((entry) => entry.replace(/ @.*/, "")).join("|") !== names.join("|")) throw new Error(`tab order differs from DOM order at ${width}`);
        // The actions are described by their row, so a repeated name is not ambiguous.
        record.describedBy = await first.locator("a[aria-describedby], button[aria-describedby]").count();
        // Show transcript opens beneath its own row and keeps focus on the button.
        const show = first.getByRole("button", { name: "Show transcript" });
        await show.focus();
        await page.keyboard.press("Enter");
        const hide = first.getByRole("button", { name: "Hide transcript" });
        await expect(hide).toBeFocused();
        await expect(hide).toHaveAttribute("aria-expanded", "true");
        record.overflowWithTranscript = await page.evaluate(() => document.documentElement.scrollWidth > innerWidth);
        await page.screenshot({ path: `${out}/rows-${state}-transcript-${width}.png`, fullPage: true });
        await page.keyboard.press("Enter");
      }
      if (["partial-rows", "failure", "expired-auth"].includes(state)) {
        await page.goto(`${base}?scenario=${state}`);
        let tabs = 0;
        while (!(await check.evaluate((el) => el === document.activeElement)) && tabs < 60) {
          await page.keyboard.press("Tab");
          tabs++;
        }
        await expect(check).toBeFocused();
        await page.keyboard.press("Enter");
        await expect(check).toHaveText("Checking…");
        await expect(check).toBeFocused();
        await page.evaluate(() => window.releaseFetch());
        await expect(check).toHaveText("Check again");
        await expect(check).toBeFocused();
        if (state === "partial-rows") await expect(rows).toHaveCount(3);
        if (state === "failure") await expect(rows).toHaveCount(2);
        if (state === "expired-auth") await expect(rows).toHaveCount(1);
        await page.screenshot({ path: `${out}/rows-${state}-after-${width}.png`, fullPage: true });
        Object.assign(record, { tabsToCheck: tabs, overflowAfter: await page.evaluate(() => document.documentElement.scrollWidth > innerWidth) });
      }
      results.push(record);
      if (record.overflow || record.overflowAfter || record.overflowWithTranscript) throw new Error(`horizontal overflow: ${state} at ${width}`);
    }
    if (errors.length) throw new Error(errors.join("\n"));
    await context.close();
  }
  fs.writeFileSync(`${out}/session-rows-browser.json`, JSON.stringify(results, null, 2) + "\n");
  await browser.close();
  server.close();
  console.log(`Session rows fixture: ${results.length} state captures across three widths passed`);
})().catch((e) => { console.error(e); process.exit(1); });
