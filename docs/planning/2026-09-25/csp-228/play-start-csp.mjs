// A real signed-in playground session on production as the exempt test user:
// start, wait for words, finish; report every CSP console message (#228).
import { homedir } from "node:os";
import { createRequire } from "node:module";
const require = createRequire("/home3/adnan/repos/SpeechRelay/speechrelay-play/package.json");
const { chromium } = require("@playwright/test");
const [clip, out] = process.argv.slice(2);
const log = (k, v) => console.log(new Date().toISOString(), k, JSON.stringify(v));
const b = await chromium.launch({ args: ["--use-fake-ui-for-media-stream", "--use-fake-device-for-media-stream",
  "--autoplay-policy=no-user-gesture-required", `--use-file-for-fake-audio-capture=${clip}%noloop`] });
const ctx = await b.newContext({ storageState: `${homedir()}/.cache/speechrelay-live/exempt-state.json`, viewport: { width: 1440, height: 900 } });
const p = await ctx.newPage();
const csp = [];
p.on("console", (m) => /Content Security Policy|Refused/i.test(m.text()) && csp.push(`${m.type()}: ${m.text().slice(0, 160)}`));
p.on("pageerror", (e) => csp.push(`pageerror: ${e.message.slice(0, 160)}`));
await p.goto("https://play.speechrelay.online/", { waitUntil: "networkidle" });
log("policy", await p.evaluate(() => document.querySelector('meta[http-equiv="Content-Security-Policy"]')?.content.match(/connect-src[^;]*/)?.[0]));
await p.getByRole("button", { name: "Start microphone" }).click();
await p.getByRole("button", { name: "Finish session" }).waitFor({ timeout: 120000 });
log("streaming", { csp });
await p.waitForTimeout(25000);
await p.getByRole("button", { name: "Finish session" }).click();
await p.getByRole("heading", { name: /Session complete|No speech/ }).waitFor({ timeout: 90000 });
log("done", { heading: await p.locator("h2").first().innerText(), words: (await p.locator("main").innerText()).length, csp });
await p.screenshot({ path: `${out}/play-session-1440.png`, fullPage: true });
await b.close();
