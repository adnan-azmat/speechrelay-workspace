// Debug for #267: which media events fire around a stale seek, and whether
// the served player has the proactive re-sign. Logs event names and times only.
import { homedir } from "node:os";
import { createRequire } from "node:module";
const require = createRequire("/home3/adnan/repos/SpeechRelay/speechrelay-play/package.json");
const { chromium } = require("@playwright/test");
const [id, pauseMs = "55000"] = process.argv.slice(2);
const browser = await chromium.launch({ args: ["--autoplay-policy=no-user-gesture-required"] });
const page = await (await browser.newContext({ storageState: `${homedir()}/.cache/speechrelay-live/exempt-state.json` })).newPage();
await page.goto(`https://app.speechrelay.online/dashboard/sessions/${id}`, { waitUntil: "networkidle" });
await page.locator("audio").evaluate((a) => {
  window.__ev = [];
  const t0 = Date.now();
  for (const e of ["loadstart", "loadedmetadata", "play", "playing", "pause", "seeking", "seeked", "waiting", "stalled", "error", "abort", "emptied"])
    a.addEventListener(e, () => window.__ev.push(`${((Date.now() - t0) / 1000).toFixed(1)} ${e} signed=${a.currentSrc.includes("signed=")} t=${Math.round(a.currentTime)}`));
});
await page.locator("audio").evaluate((a) => a.play());
await page.waitForTimeout(3000);
await page.locator("audio").evaluate((a) => a.pause());
await page.waitForTimeout(Number(pauseMs));
await page.locator("audio").evaluate((a) => { a.currentTime = 540; return a.play().catch(() => {}); });
await page.waitForTimeout(5000);
console.log((await page.evaluate(() => window.__ev)).join("\n"));
await browser.close();
