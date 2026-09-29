// #267 live: stored audio keeps playing past its 60-second signed link
// (control c171563). As the exempt test user:
//   1. <short-id>: play 4 s, pause 75 s, seek near the end and play.
//   2. <long-id>: play continuously from 5:00 for 100 s, which outlives the
//      link while playing.
// Pass: currentTime advances after each, and no error is left on the element.
//
//   node audio.mjs <short-id> <long-id>
import { homedir } from "node:os";
import { createRequire } from "node:module";
const require = createRequire("/home3/adnan/repos/SpeechRelay/speechrelay-play/package.json");
const { chromium } = require("@playwright/test");

const APP = "https://app.speechrelay.online";
const [shortId, longId] = process.argv.slice(2);
const log = (k, v) => console.log(new Date().toISOString(), k, JSON.stringify(v));
const state = `${homedir()}/.cache/speechrelay-live/exempt-state.json`;
const browser = await chromium.launch({ args: ["--autoplay-policy=no-user-gesture-required"] });
const page = await (await browser.newContext({ storageState: state })).newPage();
const audioRequests = [];
page.on("request", (r) => r.url().includes("format=audio") && audioRequests.push(new Date().toISOString()));
const audio = () => page.locator("audio");
const media = () => audio().evaluate((a) => ({ t: Math.round(a.currentTime * 10) / 10, paused: a.paused, error: a.error && a.error.code }));
const alerts = () => page.locator("main [role=alert]").allInnerTexts();

await page.goto(`${APP}/dashboard/sessions/${shortId}`, { waitUntil: "networkidle" });
await audio().evaluate((a) => a.play());
await page.waitForTimeout(4000);
log("short-playing", await media());
await audio().evaluate((a) => a.pause());
await page.waitForTimeout(75000);
await audio().evaluate((a) => { a.currentTime = a.duration - 10; return a.play().catch(() => {}); });
await page.waitForTimeout(6000);
log("short-after-75s-pause-and-seek", { ...(await media()), alerts: await alerts(), source_requests: audioRequests.length });

audioRequests.length = 0;
await page.goto(`${APP}/dashboard/sessions/${longId}`, { waitUntil: "networkidle" });
await audio().evaluate((a) => { a.currentTime = 300; return a.play(); }).catch(() => {});
for (let i = 0; i < 5; i++) {
  await page.waitForTimeout(20000);
  log("long-playing", { ...(await media()), source_requests: audioRequests.length });
}
log("long-alerts", await alerts());
await browser.close();
