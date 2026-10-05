// #320 items 3 and 6, no fleet needed. Uses the saved test-login state.
//   node dashboard.mjs stall  <out>   exempt: hold Check again's /api/sessions
//                                     in the browser past the 20 s client
//                                     deadline, then let the next press through
//   node dashboard.mjs empty  <out>   limited: Recordings for an account with
//                                     no saved sessions
// The stall is induced in this browser only: the held request never reaches
// production, so nothing is changed there.
import { homedir } from "node:os";
import { createRequire } from "node:module";
const require = createRequire("/home3/adnan/repos/SpeechRelay/speechrelay-play/package.json");
const { chromium } = require("@playwright/test");

const [mode, out] = process.argv.slice(2);
const kind = mode === "empty" ? "limited" : "exempt";
const state = `${process.env.LIVE_STATE_DIR ?? `${homedir()}/.cache/speechrelay-live`}/${kind}-state.json`;
const log = (k, v) => console.log(new Date().toISOString(), k, JSON.stringify(v));
const APP = "https://app.speechrelay.online";

const browser = await chromium.launch();
const context = await browser.newContext({ storageState: state, viewport: { width: 1440, height: 900 } });
const page = await context.newPage();
page.on("console", (m) => m.type() === "error" && log("console-error", m.text().slice(0, 200)));
const panel = async () => (await page.locator("main").innerText()).replace(/\n{2,}/g, "\n").slice(0, 1200);
const shoot = async (name) => {
  for (const [w, h] of [[1440, 900], [768, 1024], [375, 812]]) {
    await page.setViewportSize({ width: w, height: h });
    await page.screenshot({ path: `${out}/${name}-${w}.png`, fullPage: true });
  }
  await page.setViewportSize({ width: 1440, height: 900 });
};

if (mode === "stall") {
  // The first list is rendered on the server; the browser's own history
  // request is Check again (and Load older), so that is what is held.
  await page.goto(`${APP}/dashboard/sessions`, { waitUntil: "networkidle" });
  const rows = await page.locator("[id^=recording-]").count();
  log("loaded", { rows });
  let held = 0;
  const hold = (route) => { held += 1; log("held", { method: route.request().method(), path: new URL(route.request().url()).pathname }); };
  await page.route(/\/api\/sessions(\?|$)/, hold);
  const again = page.getByRole("button", { name: /Check again/ });
  await again.focus();
  const t0 = Date.now();
  await page.keyboard.press("Enter");
  await page.getByText("Could not refresh session history.").waitFor({ timeout: 60000 });
  log("stalled-state", { seconds: (Date.now() - t0) / 1000, held, rowsKept: await page.locator("[id^=recording-]").count(),
    focused: await page.evaluate(() => document.activeElement?.textContent), main: await panel() });
  await shoot("stall-refresh-failed");
  await page.unroute(/\/api\/sessions(\?|$)/, hold);
  await page.keyboard.press("Enter");
  await page.getByText("Could not refresh session history.").waitFor({ state: "detached", timeout: 60000 });
  log("recovered", { rows: await page.locator("[id^=recording-]").count(), main: await panel() });
  await shoot("stall-recovered");
} else {
  const r = await page.goto(`${APP}/dashboard/sessions`, { waitUntil: "networkidle" });
  await page.waitForTimeout(3000);
  log("recordings", { status: r.status(), at: new URL(page.url()).pathname, rows: await page.locator("[id^=recording-]").count(), main: await panel() });
  await shoot("empty-recordings");
}
await browser.close();
process.exit(0);
