// #314/#315 live walk on production as the exempt test-login user, during a
// fleet window: Prepare -> Live -> Finish -> Result -> Open Recordings -> the
// new row -> its page -> timestamp playback -> transcript download -> Back.
//   node walk.mjs <out-dir> <clip.wav>
// Needs ~/.cache/speechrelay-live/exempt-state.json (`live.mjs login --as
// exempt`). Never prints cookies, tokens or signed URLs.
import { createRequire } from "node:module";
import { mkdirSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
const require = createRequire("/home3/adnan/repos/SpeechRelay/speechrelay-play/package.json");
const { chromium } = require("@playwright/test");

const PLAY = "https://play.speechrelay.online";
const [outDir, wav] = process.argv.slice(2);
mkdirSync(outDir, { recursive: true });
const rows = [];
const log = (k, v) => { rows.push({ at: new Date().toISOString(), k, v }); console.log(k, JSON.stringify(v)); };
const browser = await chromium.launch({ args: ["--use-fake-ui-for-media-stream", "--use-fake-device-for-media-stream", "--autoplay-policy=no-user-gesture-required", `--use-file-for-fake-audio-capture=${wav}%noloop`] });
const context = await browser.newContext({ storageState: `${homedir()}/.cache/speechrelay-live/exempt-state.json`, viewport: { width: 1440, height: 900 }, acceptDownloads: true });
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
const shot = async (name, widths = [1440, 375]) => {
  for (const width of widths) {
    await page.setViewportSize({ width, height: width === 375 ? 812 : 900 });
    await page.waitForTimeout(300);
    await page.screenshot({ path: `${outDir}/${name}-${width}.png` });
  }
  await page.setViewportSize({ width: 1440, height: 900 });
};
const frames = () => page.evaluate(() => window.__got.map((e) => JSON.parse(e)));
try {
  await page.goto(`${PLAY}/`, { waitUntil: "networkidle" });
  log("view", await page.locator("[data-session-view]").getAttribute("data-session-view"));
  await shot("1-prepare");
  await page.getByRole("button", { name: "Start microphone" }).click();
  await page.waitForFunction(() => window.__got.some((e) => e.includes('"session.accepted"')), null, { timeout: 120000 });
  const accepted = (await frames()).find((e) => e.type === "session.accepted");
  const sessionId = accepted.session_id ?? null;
  log("accepted", { sessionId });
  await page.waitForTimeout(18000);
  log("live", { view: await page.locator("[data-session-view]").getAttribute("data-session-view"), finish: await page.getByRole("button", { name: "Finish session" }).count() });
  await shot("2-live");
  await page.waitForTimeout(10000);
  await page.getByRole("button", { name: "Finish session" }).click();
  await page.waitForFunction(() => window.__got.some((e) => e.includes('"session.completed"') || e.includes('"type":"error"')), null, { timeout: 120000 });
  const got = await frames();
  const done = got.find((e) => e.type === "session.completed" || e.type === "error");
  log("completed", { type: done.type, reason: done.reason, finals: got.filter((e) => e.type === "transcript.final").length });
  await page.waitForTimeout(1000);
  log("result", { view: await page.locator("[data-session-view]").getAttribute("data-session-view"), focused: await page.evaluate(() => document.activeElement?.textContent?.trim()), notes: (await page.locator("main").innerText()).match(/A copy is kept[^\n]*/)?.[0] ?? null, recordingsLink: await page.getByRole("link", { name: "Open Recordings" }).getAttribute("href").catch(() => null) });
  await shot("3-result");
  await page.getByRole("link", { name: "Open Recordings" }).click();
  await page.waitForLoadState("networkidle");
  const ids = () => page.locator("li[id^=recording-]").evaluateAll((els) => els.map((e) => e.id));
  const before = new Set(await ids());
  let rowId = sessionId ? `recording-${sessionId}` : null;
  const startedPoll = Date.now();
  // A new recording ships within about 5 minutes and is synced when listed.
  const present = async () => rowId ? (await ids()).includes(rowId) : (await ids()).some((id) => !before.has(id));
  while (!(await present()) && Date.now() - startedPoll < 9 * 60000) {
    await page.waitForTimeout(30000);
    await page.reload({ waitUntil: "networkidle" });
  }
  rowId ??= (await ids()).find((id) => !before.has(id)) ?? "none";
  const row = page.locator(`li[id="${rowId}"]`);
  log("row", { rowId, hadSessionId: !!sessionId, wasListedBefore: before.has(rowId) });
  log("listed", { found: await row.count(), afterSeconds: Math.round((Date.now() - startedPoll) / 1000), facts: (await row.locator("dl").innerText().catch(() => "")).replace(/\s+/g, " ") });
  await row.scrollIntoViewIfNeeded().catch(() => {});
  await shot("4-list");
  await row.getByRole("link", { name: /^Open (transcript|recording)$/ }).click();
  await page.waitForLoadState("networkidle");
  log("detail", { h1: await page.locator("main h1").innerText(), keep: (await page.getByRole("region", { name: "Keep a copy" }).locator("p").first().innerText()).replace(/\s+/g, " "), turns: await page.getByRole("region", { name: "Conversation" }).locator("li").count() });
  await shot("5-detail");
  const play = page.getByRole("button", { name: /^Play from/ }).first();
  log("play-from", { label: await play.getAttribute("aria-label").catch(() => null) ?? await play.innerText() });
  await play.click();
  await page.waitForTimeout(4000);
  log("playing", await page.evaluate(() => { const a = document.querySelector("audio"); return a ? { paused: a.paused, currentTime: Math.round(a.currentTime * 10) / 10, error: a.error?.code ?? null } : null; }));
  const download = page.waitForEvent("download");
  await page.getByRole("region", { name: "Keep a copy" }).getByRole("link", { name: "Transcript", exact: true }).click();
  const file = await download;
  log("download", { name: file.suggestedFilename(), failure: await file.failure() });
  await page.getByRole("link", { name: "Back to recordings" }).click();
  await page.waitForURL(/#recording-/);
  await page.waitForTimeout(1500);
  log("back", { marked: await page.evaluate((id) => document.getElementById(id)?.className.includes("returnedRow") ?? false, rowId), focusInRow: await page.evaluate(() => document.activeElement?.closest("li")?.id ?? null) === rowId });
  await shot("6-back", [1440]);
} catch (error) {
  log("error", String(error).slice(0, 400));
  await page.screenshot({ path: `${outDir}/error.png`, fullPage: true });
}
writeFileSync(`${outDir}/walk.json`, JSON.stringify(rows, null, 2) + "\n");
await browser.close().catch(() => {});
process.exit(0);
