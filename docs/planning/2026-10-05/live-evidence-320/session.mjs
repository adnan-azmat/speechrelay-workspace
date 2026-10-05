// #320 items 1, 2, 4 and 5 on production with a fleet window open.
//   node session.mjs long    <clip> <out>  exempt: pause past 1500 words,
//                                          returning speaker's open word, Stop
//                                          and both exports
//   node session.mjs timeout <clip> <out>  exempt: Finish whose flush is never
//                                          acknowledged, so the 30 s bound ends it
//   node session.mjs off     <clip> <out>  limited, history already Off: one
//                                          short finished session
// The clip needs about 5 s of leading silence (LESSONS). The timeout run drops
// the worklet's flush acknowledgement in this browser, as e2e/finishing.spec.ts
// does: the worker never gets stream.end, so only the page's bound ends it.
import { readFileSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { createRequire } from "node:module";
const require = createRequire("/home3/adnan/repos/SpeechRelay/speechrelay-play/package.json");
const { chromium } = require("@playwright/test");

const [mode, clip, out] = process.argv.slice(2);
const kind = mode === "off" ? "limited" : "exempt";
const state = `${process.env.LIVE_STATE_DIR ?? `${homedir()}/.cache/speechrelay-live`}/${kind}-state.json`;
const PLAY = "https://play.speechrelay.online";
const log = (k, v) => console.log(new Date().toISOString(), k, JSON.stringify(v));

const browser = await chromium.launch({ args: ["--use-fake-ui-for-media-stream", "--use-fake-device-for-media-stream",
  "--autoplay-policy=no-user-gesture-required", `--use-file-for-fake-audio-capture=${clip}%noloop`] });
const context = await browser.newContext({ storageState: state, viewport: { width: 1440, height: 900 }, acceptDownloads: true });
await context.grantPermissions(["clipboard-read", "clipboard-write"], { origin: PLAY });
await context.addInitScript((dropFlush) => {
  const Native = window.WebSocket;
  window.__got = [];
  window.__close = null;
  window.__words = 0;
  window.WebSocket = class extends Native {
    constructor(u, p) {
      super(u, p);
      if ([].concat(p ?? []).includes("dicon.v1")) {
        window.__socket = this;
        this.addEventListener("message", (m) => {
          if (typeof m.data !== "string") return;
          const e = JSON.parse(m.data);
          if (e.type === "transcript.partial") { window.__words += e.appended?.length ?? 0; window.__got.push({ t: Date.now(), type: e.type, speaker: e.speaker, stable: e.stable_prefix_words, appended: e.appended?.length ?? 0, open: e.open_word }); }
          else if (e.type !== "speaker.update") window.__got.push({ t: Date.now(), type: e.type, state: e.state, reason: e.reason, code: e.code, session_id: e.session_id, speaker: e.speaker });
        });
        this.addEventListener("close", (c) => { window.__close = { code: c.code, at: Date.now() }; });
      }
    }
  };
  const gum = navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices);
  window.__tracks = [];
  navigator.mediaDevices.getUserMedia = async (c) => { const s = await gum(c); window.__tracks.push(...s.getTracks()); return s; };
  if (dropFlush) {
    const post = MessagePort.prototype.postMessage;
    MessagePort.prototype.postMessage = function (message, ...rest) {
      if (message && message.flush === true) { window.__flushDropped = Date.now(); return; }
      return post.call(this, message, ...rest);
    };
  }
  // The turns as rendered, every 300 ms: speaker, committed words, open word.
  window.__snaps = [];
  setInterval(() => {
    const region = document.querySelector('[aria-label="Conversation"]');
    if (!region) return;
    const turns = [...region.querySelectorAll("li[data-speaker]")].map((li) => {
      const p = li.querySelector("p");
      const open = p?.querySelector("span")?.firstChild?.textContent ?? "";
      const words = (p?.firstChild?.nodeType === 3 ? p.firstChild.textContent : "").trim();
      return { s: li.dataset.speaker, n: words ? words.split(/\s+/).length : 0, last: words.split(/\s+/).slice(-2).join(" "), open };
    });
    window.__snaps.push({ t: Date.now(), turns });
    if (window.__snaps.length > 4000) window.__snaps.shift();
  }, 300);
}, mode === "timeout");

const page = await context.newPage();
page.on("console", (m) => m.type() === "error" && log("console-error", m.text().slice(0, 200)));
const main = async () => (await page.locator("main").innerText()).replace(/\n{2,}/g, "\n");
const shoot = async (name) => {
  for (const [w, h] of [[1440, 900], [768, 1024], [375, 812]]) {
    await page.setViewportSize({ width: w, height: h });
    await page.screenshot({ path: `${out}/${name}-${w}.png`, fullPage: true });
  }
  await page.setViewportSize({ width: 1440, height: 900 });
};
const frames = () => page.evaluate(() => window.__got.filter((e) => e.type !== "transcript.partial"));
const tracks = () => page.evaluate(() => window.__tracks.map((t) => t.readyState));
const exports = async (prefix) => {
  const copy = page.getByRole("button", { name: /^Copy transcript/ });
  await copy.click();
  const copied = await page.evaluate(() => navigator.clipboard.readText());
  const [download] = await Promise.all([page.waitForEvent("download"), page.getByRole("button", { name: /^Download transcript/ }).click()]);
  const path = `${out}/${prefix}-download.txt`;
  await download.saveAs(path);
  const downloaded = readFileSync(path, "utf8");
  writeFileSync(`${out}/${prefix}-copied.txt`, copied);
  log(`${prefix}-exports`, { copiedFirstLine: copied.split("\n")[0], downloadedFirstLine: downloaded.split("\n")[0], identical: copied === downloaded, copiedLines: copied.split("\n").length });
};
const finish = async (name) => {
  writeFileSync(`${out}/${name}-frames.json`, JSON.stringify(await page.evaluate(() => window.__got), null, 0));
  writeFileSync(`${out}/${name}-snaps.json`, JSON.stringify(await page.evaluate(() => window.__snaps), null, 0));
  await browser.close();
  process.exit(0);
};

await page.goto(`${PLAY}/`, { waitUntil: "networkidle" });
const start = page.getByRole("button", { name: "Start microphone" });
log("loaded", { start: await start.count(), account: (await page.locator("header").innerText()).includes("Recordings") });
await start.click();
await page.waitForFunction(() => window.__got.some((e) => e.type === "session.accepted"), null, { timeout: 120000 });
log("accepted", (await frames()).find((e) => e.type === "session.accepted"));

if (mode === "long") {
  const region = page.getByRole("region", { name: "Conversation" });
  await page.waitForFunction(() => window.__words >= 120, null, { timeout: 300000 });
  await region.evaluate((el) => { el.scrollTop = 0; el.dispatchEvent(new Event("scroll")); });
  await page.waitForTimeout(500);
  const first = async () => region.locator("li[data-speaker]").first().innerText();
  const pausedAt = { words: await page.evaluate(() => window.__words), first: await first() };
  log("paused", { ...pausedAt, jump: await page.getByRole("button", { name: "Jump to latest words" }).count() });
  await shoot("long-paused-early");
  await page.waitForFunction(() => window.__words >= 1700, null, { timeout: 900000, polling: 2000 });
  const now = { words: await page.evaluate(() => window.__words), first: await first(), trimmedNote: await page.getByText("Earlier words are not shown here.").count(),
    shownWords: await region.evaluate((el) => el.innerText.split(/\s+/).length), jump: await page.getByRole("button", { name: "Jump to latest words" }).count() };
  log("paused-past-1500", { ...now, sameFirstTurn: now.first === pausedAt.first });
  await shoot("long-paused-past-1500");
  await page.getByRole("button", { name: "Jump to latest words" }).focus();
  await page.keyboard.press("Enter");
  await page.waitForTimeout(800);
  log("jumped", { focused: await page.evaluate(() => document.activeElement?.getAttribute("aria-label")), atEnd: await region.evaluate((el) => el.scrollHeight - el.scrollTop - el.clientHeight < 24),
    first: await first(), jump: await page.getByRole("button", { name: "Jump to latest words" }).count() });
  await page.getByRole("button", { name: "Stop without final transcript" }).click();
  await page.getByRole("heading", { name: "Session stopped" }).waitFor({ timeout: 30000 });
  await page.waitForTimeout(1000);
  log("stopped", { close: await page.evaluate(() => window.__close), tracks: await tracks(), frames: (await frames()).slice(-3), main: (await main()).slice(0, 600) });
  await exports("stop");
  await shoot("long-stopped");
  await finish("long");
}

if (mode === "timeout") {
  await page.waitForTimeout(40000);
  const t0 = Date.now();
  await page.getByRole("button", { name: /Finish session/ }).click();
  await page.getByRole("heading", { name: "The final transcript did not arrive" }).waitFor({ timeout: 90000 });
  log("timed-out", { seconds: (Date.now() - t0) / 1000, flushDropped: await page.evaluate(() => !!window.__flushDropped), close: await page.evaluate(() => window.__close), tracks: await tracks(),
    frames: (await frames()).slice(-3), main: (await main()).slice(0, 700) });
  await exports("timeout");
  await shoot("timeout-result");
  await finish("timeout");
}

if (mode === "off") {
  await page.waitForTimeout(30000);
  await page.getByRole("button", { name: /Finish session/ }).click();
  await page.waitForFunction(() => window.__got.some((e) => e.type === "session.completed") && window.__close, null, { timeout: 90000 });
  await page.waitForTimeout(1500);
  const text = await main();
  log("finished", { frames: (await frames()).slice(-3), notSaved: text.includes("Not saved. Download this transcript before you leave"), kept: text.includes("A copy is kept in your account"),
    openRecordings: await page.getByRole("link", { name: "Open Recordings" }).count(), main: text.slice(0, 700) });
  await shoot("off-result");
  await finish("off");
}
