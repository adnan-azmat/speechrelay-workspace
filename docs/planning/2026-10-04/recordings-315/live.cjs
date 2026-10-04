// Live check on production (#315) as the exempt test-login user, with the
// state `live.mjs login --as exempt` saved. Reads only: lists recordings,
// opens one, returns with Back, and reads the playground header. Never prints
// cookies or signed URLs. Usage: node live.cjs
const fs = require("fs"), path = require("path"), os = require("os");
const root = path.resolve(__dirname, "../../../..");
const { chromium, expect } = require(root + "/speechrelay-play/node_modules/@playwright/test");
const state = (process.env.LIVE_STATE_DIR || `${os.homedir()}/.cache/speechrelay-live`) + "/exempt-state.json";
const shots = path.join(__dirname, "screenshots", "live");
fs.mkdirSync(shots, { recursive: true });
(async () => {
  const browser = await chromium.launch();
  const rows = [];
  for (const width of [375, 768, 1440]) {
    const context = await browser.newContext({ storageState: state, viewport: { width, height: 900 }, reducedMotion: "reduce" });
    const page = await context.newPage();
    const errors = [];
    page.on("console", (m) => m.type() === "error" && errors.push(m.text().slice(0, 120)));
    await page.goto("https://app.speechrelay.online/dashboard/sessions", { waitUntil: "networkidle" });
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Recordings");
    const firstRow = page.locator("main ul li[id^=recording-]").nth(5);
    await expect(firstRow).toBeVisible();
    await page.screenshot({ path: `${shots}/list-${width}.png` });
    const list = {
      current: await page.locator('nav[aria-label="Dashboard"] [aria-current]').allTextContents(),
      rows: await page.locator("main ul li[id^=recording-]").count(),
      firstFacts: (await firstRow.locator("dl").innerText()).replace(/\s+/g, " "),
      scrollWidth: await page.evaluate(() => document.documentElement.scrollWidth),
    };
    const rowId = await firstRow.getAttribute("id");
    await firstRow.getByRole("link", { name: /^Open (transcript|recording)$/ }).click();
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Recording");
    await page.waitForLoadState("networkidle");
    await page.screenshot({ path: `${shots}/detail-${width}.png` });
    const detail = {
      current: await page.locator('nav[aria-label="Dashboard"] [aria-current]').allTextContents(),
      keep: (await page.getByRole("region", { name: "Keep a copy" }).locator("p").first().innerText()).replace(/\s+/g, " "),
      back: await page.getByRole("link", { name: "Back to recordings" }).getAttribute("href"),
      scrollWidth: await page.evaluate(() => document.documentElement.scrollWidth),
    };
    await page.getByRole("link", { name: "Back to recordings" }).click();
    await page.waitForURL(/#recording-/);
    await page.waitForLoadState("networkidle");
    const back = { url: new URL(page.url()).pathname + new URL(page.url()).hash, targetIsRow: await page.evaluate(() => document.querySelector(":target")?.id ?? null), rowId };
    // Next's client navigation sets no :target; the list marks and focuses the row itself.
    await page.waitForFunction((id) => document.activeElement?.closest("li")?.id === id, rowId, { timeout: 5000 }).catch(() => {});
    back.focusInRow = await page.evaluate(() => document.activeElement?.closest("li")?.id ?? null);
    back.rowTopInViewport = await page.evaluate((id) => { const r = document.getElementById(id).getBoundingClientRect(); return r.top >= 0 && r.top < innerHeight; }, rowId);
    back.marked = await page.evaluate((id) => document.getElementById(id)?.className.includes("returnedRow") ?? false, rowId);
    await page.screenshot({ path: `${shots}/back-${width}.png` });
    await page.goto("https://play.speechrelay.online/", { waitUntil: "networkidle" });
    const account = page.getByRole("navigation", { name: "Account" });
    if (width <= 768) await page.getByRole("button", { name: "Menu" }).click();
    await expect(account.getByRole("link", { name: "Recordings" })).toBeVisible();
    const play = { recordingsHref: await account.getByRole("link", { name: "Recordings" }).getAttribute("href") };
    await page.screenshot({ path: `${shots}/play-header-${width}.png` });
    rows.push({ width, list, detail, back, play, consoleErrors: errors });
    await context.close();
  }
  fs.writeFileSync(path.join(__dirname, "live.json"), JSON.stringify(rows, null, 2) + "\n");
  console.log(JSON.stringify(rows, null, 1));
  process.exit(0);
})().catch((e) => { console.error(String(e).slice(0, 2000)); process.exit(1); });
