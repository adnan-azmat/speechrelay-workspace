// #267 live: the stored-session pages on production (control 6b22b18) as the
// exempt test user, for the session play-session.mjs recorded.
//
//   node dashboard.mjs <session-id> <out-dir>
//
// Checks history and the session page at 375/768/1440, audio playback and a
// seek after the 60 s signed link has expired, the text download's speaker
// names, keyboard delete of the test account's OLDEST session (never the new
// one), and Settings' retention choices. Never prints cookies or SAS URLs.
import { homedir } from "node:os";
import { createRequire } from "node:module";
const require = createRequire("/home3/adnan/repos/SpeechRelay/speechrelay-play/package.json");
const { chromium } = require("@playwright/test");

const APP = "https://app.speechrelay.online";
const [id, out] = process.argv.slice(2);
const log = (k, v) => console.log(new Date().toISOString(), k, JSON.stringify(v));
const state = `${homedir()}/.cache/speechrelay-live/exempt-state.json`;
const browser = await chromium.launch({ args: ["--autoplay-policy=no-user-gesture-required"] });
const page = await (await browser.newContext({ storageState: state })).newPage();
const errors = [];
page.on("pageerror", (e) => errors.push(e.message));
const overflow = () => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
const focused = () => page.evaluate(() => { const el = document.activeElement; return el ? `${el.tagName}:${(el.textContent || "").trim().slice(0, 40)}` : null; });

for (const width of [375, 768, 1440]) {
  await page.setViewportSize({ width, height: 900 });
  await page.goto(`${APP}/dashboard/sessions`, { waitUntil: "networkidle" });
  const rows = page.locator("section[aria-labelledby=session-history-heading] li");
  log("history", { width, overflow_px: await overflow(), rows: await rows.count(), first: (await rows.first().innerText()).replace(/\n/g, " | ").slice(0, 160) });
  await page.screenshot({ path: `${out}/history-${width}.png` });
  await page.goto(`${APP}/dashboard/sessions/${id}`, { waitUntil: "networkidle" });
  const text = await page.locator("main").innerText();
  log("detail", { width, overflow_px: await overflow(), turns: await page.locator("[aria-label=Conversation] li").count(), wire_names: /speaker_\d/.test(text), lead: (await page.locator("main p").nth(1).innerText()).slice(0, 140) });
  await page.screenshot({ path: `${out}/detail-${width}.png`, fullPage: true });
}

// Audio: the player's source is a 303 to a 60-second signed URL.
await page.setViewportSize({ width: 1440, height: 900 });
const audio = page.locator("audio");
const media = () => audio.evaluate((a) => ({ t: Math.round(a.currentTime * 10) / 10, duration: a.duration, paused: a.paused, error: a.error && a.error.code, buffered: a.buffered.length ? Math.round(a.buffered.end(a.buffered.length - 1)) : 0 }));
await audio.evaluate((a) => a.play());
await page.waitForTimeout(4000);
log("audio-playing", await media());
await audio.evaluate((a) => a.pause());
log("audio-paused-waiting-75s", await media());
await page.waitForTimeout(75000);
await audio.evaluate((a) => { a.currentTime = Math.max(0, a.duration - 8); return a.play(); }).catch((e) => log("play-rejected", String(e)));
await page.waitForTimeout(4000);
log("audio-after-seek", await media());

const download = await page.request.get(`${APP}/api/sessions/${id}/download`);
const body = await download.text();
log("text-download", { status: download.status(), disposition: download.headers()["content-disposition"], wire_names: /speaker_\d/.test(body), head: body.split("\n").slice(0, 3).map((l) => l.slice(0, 60)) });

// Keyboard delete of the oldest session in the list.
await page.goto(`${APP}/dashboard/sessions`, { waitUntil: "networkidle" });
const rows = page.locator("section[aria-labelledby=session-history-heading] li");
const before = await rows.count();
const last = rows.nth(before - 1);
const oldest = await last.locator("time").getAttribute("datetime");
await last.getByRole("button", { name: "Delete session" }).focus();
await page.keyboard.press("Enter");
log("confirm", { focus: await focused() });
await last.screenshot({ path: `${out}/history-confirm-1440.png` });
await page.keyboard.press("Enter");
await page.getByText(/Session deleted\.|already been deleted/).waitFor({ timeout: 30000 });
log("deleted", { oldest_started: oldest, before, after: await rows.count(), focus: await focused() });
await page.goto(`${APP}/dashboard/sessions`, { waitUntil: "networkidle" });
log("after-reload", { rows: await rows.count(), still_listed: (await page.locator(`time[datetime="${oldest}"]`).count()) > 0 });

await page.goto(`${APP}/dashboard/settings`, { waitUntil: "networkidle" });
await page.screenshot({ path: `${out}/settings-1440.png`, fullPage: true });
log("settings-retention", (await page.locator("main").innerText()).match(/Retention[\s\S]{0,400}/)?.[0]?.replace(/\n/g, " | ").slice(0, 400));
log("page-errors", errors);
await browser.close();
