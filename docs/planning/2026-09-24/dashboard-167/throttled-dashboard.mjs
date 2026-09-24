// #167 live check: signed-in navigation to app.speechrelay.online/dashboard
// under DevTools' Slow 3G profile, at 375, 768 and 1440 px. Records whether
// loading.tsx showed, when the real page arrived, layout shift between them,
// and where Tab focus goes on the loaded page.
//   node throttled-dashboard.mjs <session.json> <out-dir>
import { createRequire } from "node:module";
import { mkdirSync, writeFileSync } from "node:fs";
const require = createRequire("/home3/adnan/repos/SpeechRelay/speechrelay-play/package.json");
const { chromium } = require("@playwright/test");
const [sessionFile, out] = process.argv.slice(2);
mkdirSync(out, { recursive: true });
const APP = "https://app.speechrelay.online";
const report = {};
const browser = await chromium.launch();
for (const [w, h] of [[375, 812], [768, 1024], [1440, 900]]) {
  const context = await browser.newContext({ storageState: sessionFile, viewport: { width: w, height: h } });
  const page = await context.newPage();
  const errors = [];
  page.on("console", (m) => m.type() === "error" && errors.push(m.text().slice(0, 200)));
  // Start signed in on another app page, so the dashboard is a client navigation.
  await page.goto(`${APP}/dashboard/settings`, { waitUntil: "networkidle" });
  const cdp = await context.newCDPSession(page);
  await cdp.send("Network.enable");
  await cdp.send("Network.emulateNetworkConditions", {
    offline: false, latency: 2000, downloadThroughput: (500 * 1024) / 8 * 0.8, uploadThroughput: (500 * 1024) / 8 * 0.8,
  });
  await page.evaluate(() => {
    window.__cls = 0;
    new PerformanceObserver((l) => l.getEntries().forEach((e) => { if (!e.hadRecentInput) window.__cls += e.value; }))
      .observe({ type: "layout-shift", buffered: false });
  });
  const t0 = Date.now();
  const link = page.getByRole("link", { name: "Overview", exact: true }).first();
  const linkText = `${await link.textContent()} -> ${await link.getAttribute("href")}`;
  await link.click();
  let sawLoading = null, loaded = null, n = 0;
  while (Date.now() - t0 < 60_000) {
    const loading = await page.getByRole("status").filter({ hasText: "Loading the dashboard" }).count();
    const keys = await page.getByRole("heading", { name: "API keys" }).count();
    const lead = await page.getByText("Loading this project's keys.").count();
    if (loading && sawLoading === null) {
      sawLoading = Date.now() - t0;
      await page.screenshot({ path: `${out}/${w}-loading.png`, fullPage: true });
    }
    if (keys && !lead && !loading && new URL(page.url()).pathname === "/dashboard") { loaded = Date.now() - t0; break; }
    if (n++ % 10 === 0) await page.screenshot({ path: `${out}/${w}-t${Date.now() - t0}.png` });
    await page.waitForTimeout(100);
  }
  await page.waitForTimeout(500);
  await page.screenshot({ path: `${out}/${w}-loaded.png`, fullPage: true });
  const cls = await page.evaluate(() => window.__cls ?? null);
  const fullReload = cls === null;
  await cdp.send("Network.emulateNetworkConditions", { offline: false, latency: 0, downloadThroughput: -1, uploadThroughput: -1 });
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
  const focus = [];
  await page.locator("body").click({ position: { x: 1, y: 1 } });
  for (let i = 0; i < 12; i++) {
    await page.keyboard.press("Tab");
    focus.push(await page.evaluate(() => {
      const e = document.activeElement; const s = getComputedStyle(e);
      return { tag: e.tagName, text: (e.innerText || e.getAttribute("aria-label") || "").trim().slice(0, 40), outline: `${s.outlineStyle} ${s.outlineWidth}` };
    }));
    if (i === 2) await page.screenshot({ path: `${out}/${w}-focus.png` });
  }
  report[w] = { loading_shown_ms: sawLoading, loaded_ms: loaded, cls_during_nav: cls === null ? null : Number(cls.toFixed(4)), full_document_load: fullReload, link: linkText, final_path: new URL(page.url()).pathname, horizontal_overflow: overflow, console_errors: errors, focus };
  console.log(w, JSON.stringify(report[w]).slice(0, 300));
  await context.close();
}
await browser.close();
writeFileSync(`${out}/report.json`, JSON.stringify(report, null, 1));
