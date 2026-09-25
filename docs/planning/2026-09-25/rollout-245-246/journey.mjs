// #130: the signed-out journey from www to a running playground session, in a
// real browser (session 9, 2026-09-25).
//
//   node journey.mjs <out-dir> <clip.wav>
//
// Signed out: www -> Playground -> "Sign in with Google or GitHub" -> control
// /playground -> /signin?callbackUrl=/playground -> press Google, stopping at
// Google's page (an agent cannot sign in there). Then the #238 test login signs
// the same browser in, and the browser takes the callback Auth.js stored for
// the provider, as it would after Google: it must land on the playground with
// Start microphone, and a session from it must transcribe.
// Never prints the test-login secret, cookies, tokens or OAuth state.
import { readFileSync } from "node:fs";
import { homedir } from "node:os";
import { createRequire } from "node:module";
const require = createRequire("/home3/adnan/repos/SpeechRelay/speechrelay-play/package.json");
const { chromium } = require("@playwright/test");

const WWW = "https://www.speechrelay.online";
const APP = "https://app.speechrelay.online";
const [outDir, wav] = process.argv.slice(2);
const log = (k, v) => console.log(new Date().toISOString(), k, JSON.stringify(v));
const where = (u) => { const x = new URL(u); return x.origin + x.pathname + (x.searchParams.get("callbackUrl") ? `?callbackUrl=${x.searchParams.get("callbackUrl")}` : ""); };

const browser = await chromium.launch({ args: ["--use-fake-ui-for-media-stream", "--use-fake-device-for-media-stream",
  "--autoplay-policy=no-user-gesture-required", `--use-file-for-fake-audio-capture=${wav}%noloop`] });
const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
await context.addInitScript(() => {
  const Native = window.WebSocket;
  window.__got = [];
  window.WebSocket = class extends Native {
    constructor(u, p) {
      super(u, p);
      if ([].concat(p ?? []).includes("dicon.v1"))
        this.addEventListener("message", (m) => typeof m.data === "string" && window.__got.push(m.data));
    }
  };
});
const page = await context.newPage();

await page.goto(WWW, { waitUntil: "networkidle" });
await page.getByRole("link", { name: /^Playground$/ }).first().click();
await page.waitForLoadState("networkidle");
log("signed-out-playground", { at: where(page.url()), startButtons: await page.getByRole("button", { name: "Start microphone" }).count() });
await page.getByRole("link", { name: "Sign in with Google or GitHub" }).first().click();
await page.waitForLoadState("networkidle");
log("sign-in-page", { at: where(page.url()), providers: await page.locator("main button").allInnerTexts() });
await page.screenshot({ path: `${outDir}/journey-signin-1440.png`, fullPage: true });

// Press Google and stop at Google: what the browser carries there is what
// brings it back.
const google = page.waitForRequest((r) => new URL(r.url()).hostname === "accounts.google.com", { timeout: 30000 });
await page.getByRole("button", { name: /Google/ }).click();
const toGoogle = new URL((await google).url());
const callbackCookie = (await context.cookies(APP)).find((c) => c.name.endsWith("authjs.callback-url"));
log("to-provider", { host: toGoogle.hostname, redirect_uri: toGoogle.searchParams.get("redirect_uri"),
  storedCallback: callbackCookie ? decodeURIComponent(callbackCookie.value) : null });
await page.goto("about:blank");

// The test login stands in for Google's answer; Auth.js would now send the
// browser to the stored callback.
const secret = readFileSync(`${homedir()}/.config/speechrelay/test-login-secret`, "utf8").trim();
const login = await context.request.post(`${APP}/api/test-login`, { headers: { Origin: APP, Authorization: `Bearer ${secret}` } });
log("test-login", login.status());
await page.goto(decodeURIComponent(callbackCookie.value), { waitUntil: "networkidle" });
const start = page.getByRole("button", { name: "Start microphone" });
log("returned", { at: where(page.url()), startButtons: await start.count(), header: (await page.locator("header").innerText()).replace(/\s+/g, " ") });
await page.screenshot({ path: `${outDir}/journey-return-1440.png`, fullPage: true });

await start.click();
await page.waitForFunction(() => window.__got.some((e) => e.includes('"session.accepted"')), null, { timeout: 120000 });
await page.waitForTimeout(30000);
await page.getByRole("button", { name: /Finish session/ }).click();
await page.waitForFunction(() => window.__got.some((e) => e.includes('"session.completed"') || e.includes('"type":"error"')), null, { timeout: 120000 });
const got = await page.evaluate(() => window.__got.map((e) => JSON.parse(e)));
const done = got.find((e) => e.type === "session.completed" || e.type === "error");
log("session", { type: done.type, code: done.code, reason: done.reason, audio_seconds: done.audio_seconds,
  finals: got.filter((e) => e.type === "transcript.final").length, session_id: got.find((e) => e.type === "session.accepted")?.session_id });
await page.waitForTimeout(1500);
log("page", (await page.locator("main").innerText()).replace(/\s+/g, " ").slice(0, 600));
await page.screenshot({ path: `${outDir}/journey-session-1440.png`, fullPage: true });
await browser.close();
