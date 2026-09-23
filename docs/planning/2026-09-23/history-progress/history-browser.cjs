// Renders the history fixture at 375/768/1440px, captures each state, and
// drives Check again from the keyboard. Usage: node history-browser.cjs <fixture dir>
const { chromium, expect } = require("/home3/adnan/repos/SpeechRelay/speechrelay-play/node_modules/@playwright/test");
const fs = require("fs");
const http = require("http");
const path = require("path");
const dir = process.argv[2];
const out = __dirname;
const types = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".woff2": "font/woff2" };
const server = http.createServer((req, res) => {
  const file = path.join(dir, new URL(req.url, "http://x").pathname === "/" ? "index.html" : new URL(req.url, "http://x").pathname);
  if (!file.startsWith(dir) || !fs.existsSync(file)) return res.writeHead(404).end();
  res.writeHead(200, { "content-type": types[path.extname(file)] || "application/octet-stream" }).end(fs.readFileSync(file));
});
const states = ["loading", "partial-rows", "partial-empty", "retry", "complete-empty", "legacy-empty", "failure", "expired-auth", "storage-off"];
(async () => {
  await new Promise((r) => server.listen(0, "127.0.0.1", r));
  const base = `http://127.0.0.1:${server.address().port}/`;
  const browser = await chromium.launch({ headless: true });
  const results = [];
  for (const width of [375, 768, 1440]) {
    const page = await browser.newPage({ viewport: { width, height: 900 }, reducedMotion: "reduce" });
    const errors = [];
    page.on("pageerror", (e) => errors.push(String(e)));
    const history = () => page.getByRole("region", { name: "Session history" }).or(page.locator('section[aria-labelledby="session-history-heading"]'));
    for (const state of states) {
      await page.goto(`${base}?scenario=${state}${state === "storage-off" ? "&storage=off" : ""}`);
      const section = page.locator('section[aria-labelledby="session-history-heading"]');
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
      await page.screenshot({ path: `${out}/history-${state}-${width}.png`, fullPage: true });
      const record = { width, state, overflow: await page.evaluate(() => document.documentElement.scrollWidth > innerWidth) };
      if (["partial-rows", "failure", "expired-auth"].includes(state)) {
        // Reach Check again with Tab alone, in visual order.
        let tabs = 0;
        while (!(await check.evaluate((el) => el === document.activeElement)) && tabs < 60) {
          await page.keyboard.press("Tab");
          tabs++;
        }
        await expect(check).toBeFocused();
        const ring = await check.evaluate((el) => ({ style: getComputedStyle(el).outlineStyle, width: getComputedStyle(el).outlineWidth }));
        await page.keyboard.press("Enter");
        await expect(check).toHaveText("Checking…");
        await expect(check).toHaveAttribute("aria-disabled", "true");
        await expect(check).toBeFocused();
        await expect(section.getByRole("status")).toHaveText("Checking for sessions…");
        await page.keyboard.press("Enter");
        await page.keyboard.press("Space");
        const inFlight = await page.evaluate(() => window.fixtureRequests.length);
        await page.screenshot({ path: `${out}/history-${state}-checking-${width}.png`, fullPage: true });
        await page.evaluate(() => window.releaseFetch());
        await expect(check).toHaveText("Check again");
        await expect(check).toBeFocused();
        await expect(check).not.toHaveAttribute("aria-disabled", "true");
        if (state === "partial-rows") {
          await expect(section.getByRole("status")).toHaveText("Session history checked.");
          await expect(section).not.toContainText("found so far");
          await expect(section.locator("tbody tr")).toHaveCount(3);
        }
        if (state === "failure") {
          await expect(section.getByRole("status")).toHaveText("Could not check session history.");
          await expect(section.getByRole("alert")).toHaveText("Could not refresh session history. Showing the last loaded list.");
          await expect(section.locator("tbody tr")).toHaveCount(2);
        }
        if (state === "expired-auth") {
          await expect(section.getByRole("alert")).toContainText("Your sign-in has expired. Sign in again to check session history.");
          await expect(section.getByRole("link", { name: "Sign in to continue" })).toHaveAttribute("href", "/signin?callbackUrl=%2Fdashboard%2Fsessions");
          await expect(section.locator("tbody tr")).toHaveCount(1);
        }
        await page.screenshot({ path: `${out}/history-${state}-after-${width}.png`, fullPage: true });
        Object.assign(record, { tabsToCheck: tabs, focusRing: ring, requestsWhileInFlightAfterRepeatedKeys: inFlight, requestsTotal: await page.evaluate(() => window.fixtureRequests.length), overflowAfter: await page.evaluate(() => document.documentElement.scrollWidth > innerWidth) });
      }
      results.push(record);
      if (record.overflow || record.overflowAfter) throw new Error(`horizontal overflow: ${state} at ${width}`);
    }
    if (errors.length) throw new Error(errors.join("\n"));
    await page.close();
  }
  fs.writeFileSync(`${out}/history-browser.json`, JSON.stringify(results, null, 2) + "\n");
  await browser.close();
  server.close();
  console.log(`History fixture: ${results.length} state captures across three widths passed`);
})().catch((e) => { console.error(e); process.exit(1); });
