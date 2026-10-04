// #305/#299 live, read-only: the exempt test user's usage page, and one real
// transcript and audio download from history through the new in-page path.
// After `live.mjs login --as exempt`. node live.mjs <out-dir>
// Prints no cookie, token or signed URL (only its host).
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { createRequire } from "node:module";
const require = createRequire("/home3/adnan/repos/SpeechRelay/speechrelay-play/package.json");
const { chromium } = require("@playwright/test");

const APP = "https://app.speechrelay.online";
const out = process.argv[2];
mkdirSync(out, { recursive: true });
const state = `${homedir()}/.cache/speechrelay-live/exempt-state.json`;
const results = [];
const browser = await chromium.launch();
try {
  for (const width of [375, 768, 1440]) {
    const context = await browser.newContext({
      storageState: state,
      viewport: { width, height: 900 },
      acceptDownloads: true,
    });
    const page = await context.newPage();
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
    await page.goto(`${APP}/dashboard/usage`, { waitUntil: "networkidle" });
    await page.screenshot({ path: `${out}/usage-${width}.png`, fullPage: true });
    const usage = await page.locator("main").innerText();
    const row = { width, usage: { total: /.*across all keys\./.exec(usage)?.[0], available: usage.match(/Available now: [^.]*\./g), remainingOnEnded: /Expired|Revoked/.test(usage) && /270 seconds remaining/.test(usage) } };
    if (width === 1440) {
      await page.goto(`${APP}/dashboard/sessions`, { waitUntil: "networkidle" });
      const transcript = page.getByRole("link", { name: "Download transcript", exact: true }).first();
      await transcript.waitFor({ timeout: 30_000 });
      await transcript.focus();
      const [text] = await Promise.all([page.waitForEvent("download"), page.keyboard.press("Enter")]);
      const audio = page.getByRole("link", { name: "Download audio", exact: true }).first();
      const linkAnswer = page.waitForResponse((r) => r.url().includes("format=audio&link=1"));
      const [wav] = await Promise.all([page.waitForEvent("download"), audio.focus().then(() => page.keyboard.press("Enter"))]);
      const answer = await linkAnswer;
      const wavPath = await wav.path();
      row.downloads = {
        transcript: { name: text.suggestedFilename(), bytes: readFileSync(await text.path()).length },
        audioLink: { status: answer.status(), cacheControl: answer.headers()["cache-control"] },
        audio: { name: wav.suggestedFilename(), host: new URL(wav.url()).host, riff: readFileSync(wavPath).subarray(0, 4).toString() === "RIFF" },
        stillOn: new URL(page.url()).pathname,
        alerts: await page.getByRole("alert").count(),
      };
      await page.screenshot({ path: `${out}/history-after-downloads-1440.png` });
    }
    row.errors = errors;
    results.push(row);
    await context.close();
  }
} finally {
  await browser.close();
}
writeFileSync(`${out}/results.json`, JSON.stringify(results, null, 1) + "\n");
console.log(JSON.stringify(results, null, 1));
