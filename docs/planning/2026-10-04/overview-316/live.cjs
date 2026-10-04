// Live check on production (#316): the overview for the exempt and limited
// test users, after `live.mjs login --as exempt` and `--as limited`. Reads
// only. Compares the page's allowance with the playground account route's
// figure for the same user. Never prints cookies or tokens.
// Usage: node live.cjs
const fs = require("fs"), path = require("path"), os = require("os");
const root = path.resolve(__dirname, "../../../..");
const { chromium, request } = require(root + "/speechrelay-play/node_modules/@playwright/test");
const dir = process.env.LIVE_STATE_DIR || `${os.homedir()}/.cache/speechrelay-live`;
const shots = path.join(__dirname, "screenshots", "live");
fs.mkdirSync(shots, { recursive: true });
(async () => {
  const browser = await chromium.launch();
  const rows = [];
  for (const kind of ["exempt", "limited"]) {
    const state = `${dir}/${kind}-state.json`;
    const api = await request.newContext({ storageState: state, extraHTTPHeaders: { Origin: "https://play.speechrelay.online" } });
    const account = await (await api.get("https://app.speechrelay.online/api/playground/account")).json();
    for (const width of [375, 768, 1440]) {
      const context = await browser.newContext({ storageState: state, viewport: { width, height: 900 }, reducedMotion: "reduce" });
      const page = await context.newPage();
      const errors = [];
      page.on("console", (m) => m.type() === "error" && errors.push(m.text().slice(0, 120)));
      await page.goto("https://app.speechrelay.online/dashboard", { waitUntil: "networkidle" });
      await page.screenshot({ path: `${shots}/${kind}-${width}.png`, fullPage: true });
      rows.push({
        kind, width,
        routeRemainingSeconds: account.remaining_seconds,
        headings: await page.locator("main h1, main h2").allTextContents(),
        playground: (await page.getByRole("region", { name: "Playground" }).innerText()).replace(/\s+/g, " "),
        recordings: (await page.getByRole("region", { name: "Recordings" }).innerText()).replace(/\s+/g, " "),
        openPlayground: await page.getByRole("link", { name: "Open the playground" }).getAttribute("href").catch(() => null),
        scrollWidth: await page.evaluate(() => document.documentElement.scrollWidth),
        consoleErrors: errors,
      });
      await context.close();
    }
    await api.dispose();
  }
  fs.writeFileSync(path.join(__dirname, "live.json"), JSON.stringify(rows, null, 2) + "\n");
  console.log(JSON.stringify(rows.filter((r) => r.width === 375), null, 1));
  process.exit(0);
})().catch((e) => { console.error(String(e).slice(0, 2000)); process.exit(1); });
