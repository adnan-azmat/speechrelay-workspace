// #233 live pass: sign in to SpeechRelay once, on your own machine, and save
// the browser session so the cluster can run the playground headless.
//
//   mkdir sr-signin && cd sr-signin
//   npm i playwright@1.61.1 && npx playwright install chromium
//   node signin.mjs
//   scp speechrelay-session.json <cluster>:/home3/adnan/data/TS_ASR/session_tail/live/
//
// The file holds a live session cookie. Never paste it anywhere; the session
// deletes it from the cluster after the pass, and you can sign out to revoke it.
import { chmodSync } from "node:fs";
import { chromium } from "playwright";

const PLAY = "https://play.speechrelay.online/";
const APP = "https://app.speechrelay.online";
const OUT = "speechrelay-session.json";

const browser = await chromium.launch({ headless: false });
const context = await browser.newContext();
const page = await context.newPage();
await page.goto(`${APP}/signin?callbackUrl=${encodeURIComponent(PLAY)}`);
console.log("Sign in in the browser window. This waits up to 10 minutes.");

const deadline = Date.now() + 10 * 60_000;
for (;;) {
  if (Date.now() > deadline) throw new Error("timed out waiting for sign-in");
  const probe = await context.request
    .get(`${APP}/api/playground/account`, { headers: { Origin: PLAY.slice(0, -1) } })
    .then((r) => (r.ok() ? r.json() : null))
    .catch(() => null);
  if (probe?.signed_in === true) break;
  await new Promise((r) => setTimeout(r, 2000));
}
await context.storageState({ path: OUT });
chmodSync(OUT, 0o600);
console.log(`Signed in. Saved ${OUT}; copy it to the cluster, then delete it here.`);
await browser.close();
