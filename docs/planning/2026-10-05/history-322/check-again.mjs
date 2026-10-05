// #322: what a failed Check again says on the deployed Recordings page.
//   node check-again.mjs <out>     exempt test-login state, saved by live.mjs login
// Press 1 is held in this browser past the 20 s client deadline (#320's
// repro), press 2 answers 503, press 3 goes through. After each press the
// script logs the status and alert regions and what holds focus. The failed
// answers are made in this browser only; nothing reaches production.
import { homedir } from "node:os";
import { createRequire } from "node:module";
const require = createRequire("/home3/adnan/repos/SpeechRelay/speechrelay-play/package.json");
const { chromium } = require("@playwright/test");

const [out] = process.argv.slice(2);
const state = `${process.env.LIVE_STATE_DIR ?? `${homedir()}/.cache/speechrelay-live`}/exempt-state.json`;
const log = (k, v) => console.log(new Date().toISOString(), k, JSON.stringify(v));
const APP = "https://app.speechrelay.online";
const FAILED = "Could not refresh session history. Showing the last loaded list.";

const browser = await chromium.launch();
const context = await browser.newContext({ storageState: state, viewport: { width: 1440, height: 900 } });
const page = await context.newPage();
page.on("console", (m) => m.type() === "error" && log("console-error", m.text().slice(0, 200)));
const shoot = async (name) => {
  for (const [w, h] of [[1440, 900], [768, 1024], [375, 812]]) {
    await page.setViewportSize({ width: w, height: h });
    await page.screenshot({ path: `${out}/${name}-${w}.png`, fullPage: false });
  }
  await page.setViewportSize({ width: 1440, height: 900 });
};
const regions = async () => ({
  status: (await page.locator("section [role=status]").allInnerTexts()).join(" | "),
  alert: (await page.locator("section [role=alert]").allInnerTexts()).join(" | "),
  occurrences: ((await page.locator("main").innerText()).split(FAILED).length - 1),
  focused: await page.evaluate(() => document.activeElement?.textContent),
  rows: await page.locator("[id^=recording-]").count(),
});

await page.goto(`${APP}/dashboard/sessions`, { waitUntil: "networkidle" });
log("loaded", { rows: await page.locator("[id^=recording-]").count() });
const again = page.getByRole("button", { name: /Check again|Checking/ });
const status = page.locator("section [role=status]");

const hold = () => log("held", {});
await page.route(/\/api\/sessions(\?|$)/, hold);
await again.focus();
await page.keyboard.press("Enter");
await status.getByText(FAILED).waitFor({ timeout: 60000 });
log("press-1-held", await regions());
await shoot("held-failed");
await page.unroute(/\/api\/sessions(\?|$)/, hold);

const fail = (route) => route.fulfill({ status: 503, body: "" });
await page.route(/\/api\/sessions(\?|$)/, fail);
await page.keyboard.press("Enter");
await status.getByText("Checking for sessions…").waitFor({ state: "detached", timeout: 30000 }).catch(() => {});
await status.getByText(FAILED).waitFor({ timeout: 30000 });
log("press-2-503", await regions());
await page.unroute(/\/api\/sessions(\?|$)/, fail);

await page.keyboard.press("Enter");
await status.getByText("Session history checked.").waitFor({ timeout: 60000 });
log("press-3-through", await regions());
await shoot("recovered");
await browser.close();
process.exit(0);
