// #267 live: force a request on an expired signed link. On the 600 s session,
// play 3 s, pause 75 s (the link is valid 60 s), then seek to 9:00, which is
// not buffered, and play. Logs each audio request's kind and status (never a
// URL). Pass: a 403 on the old link is followed by a fresh 303 and playback
// continues from 9:00.
//
//   node audio-expiry.mjs <long-id>
import { homedir } from "node:os";
import { createRequire } from "node:module";
const require = createRequire("/home3/adnan/repos/SpeechRelay/speechrelay-play/package.json");
const { chromium } = require("@playwright/test");
const [id] = process.argv.slice(2);
const log = (k, v) => console.log(new Date().toISOString(), k, JSON.stringify(v));
const browser = await chromium.launch({ args: ["--autoplay-policy=no-user-gesture-required"] });
const page = await (await browser.newContext({ storageState: `${homedir()}/.cache/speechrelay-live/exempt-state.json` })).newPage();
page.on("response", (r) => {
  const u = r.url();
  if (u.includes("format=audio")) log("source", { status: r.status(), retry: u.includes("signed=") });
  else if (u.includes("blob.core.windows.net")) log("blob", { status: r.status(), range: r.request().headers()["range"] ?? null });
});
const media = () => page.locator("audio").evaluate((a) => ({ t: Math.round(a.currentTime), paused: a.paused, error: a.error && a.error.code, buffered_to: a.buffered.length ? Math.round(a.buffered.end(0)) : 0 }));
await page.goto(`https://app.speechrelay.online/dashboard/sessions/${id}`, { waitUntil: "networkidle" });
await page.locator("audio").evaluate((a) => a.play());
await page.waitForTimeout(3000);
await page.locator("audio").evaluate((a) => a.pause());
log("paused", await media());
await page.waitForTimeout(75000);
log("seek-and-play", {});
await page.locator("audio").evaluate((a) => { a.currentTime = 540; return a.play().catch(() => {}); });
await page.waitForTimeout(8000);
log("after-seek", { ...(await media()), alerts: await page.locator("main [role=alert]").allInnerTexts() });
await browser.close();
