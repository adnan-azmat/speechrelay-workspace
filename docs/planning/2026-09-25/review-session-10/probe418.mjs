// Which dashboard pages log a hydration error, and the empty state with a
// well-formed complete sync (fixture on the client's Check again request).
import { homedir } from "node:os";
import { createRequire } from "node:module";
const require = createRequire("/home3/adnan/repos/SpeechRelay/speechrelay-play/package.json");
const { chromium } = require("@playwright/test");
const APP = "https://app.speechrelay.online";
const log = (k, v) => console.log(new Date().toISOString(), k, JSON.stringify(v));
const browser = await chromium.launch();
const context = await browser.newContext({ storageState: `${homedir()}/.cache/speechrelay-live/exempt-state.json`, timezoneId: "Asia/Singapore" });
const page = await context.newPage();
let errors = [];
page.on("pageerror", (e) => errors.push(e.message.slice(0, 40)));
for (const path of ["/dashboard", "/dashboard/usage", "/dashboard/sessions", "/dashboard/sessions/b099a019af1c4c838837e82672d87d4d", "/dashboard/settings"]) {
  errors = [];
  await page.goto(APP + path, { waitUntil: "networkidle" });
  await page.waitForTimeout(1000);
  log("page", { path: path.replace(/[0-9a-f]{32}/, "<id>"), errors });
}
const section = page.locator("section[aria-labelledby='session-history-heading']");
await page.goto(`${APP}/dashboard/sessions`, { waitUntil: "networkidle" });
await page.route(/\/api\/sessions(\?|$)/, (r) => r.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ sessions: [], sync: "complete", sync_progress: { status: "complete", inserted: 0 }, next_cursor: null }) }));
await section.getByRole("button", { name: "Check again" }).click();
await section.getByText("Session history checked.").waitFor();
log("empty-fixture", { text: (await section.innerText()).replace(/\s+/g, " ") });
await page.screenshot({ path: "history-empty-1440.png", fullPage: true });
await browser.close();
