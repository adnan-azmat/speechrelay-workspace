// #272 rendered review of the session page on a local control build over the
// seeded Postgres in seed-pg.mjs. Fixture evidence: rendering, keyboard and the
// seek on a real <audio> element, not production (that is the live pass).
//
//   node review.mjs <base-url> <out-dir> <wav>
// The audio route is answered from <wav> with byte ranges (production answers
// 303 to a 60-second signed Blob URL); every request is logged so a re-signed
// link (`&signed=`) is visible.
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
const require = createRequire("/home3/adnan/repos/SpeechRelay/speechrelay-play/package.json");
const { chromium } = require("@playwright/test");

const [base, out, wavPath] = process.argv.slice(2);
const wav = readFileSync(wavPath);
const log = (k, v) => console.log(k, JSON.stringify(v));
const browser = await chromium.launch({ args: ["--autoplay-policy=no-user-gesture-required"] });
const context = await browser.newContext();
await context.addCookies([{ name: "authjs.session-token", value: "review-session-token", url: base }]);
const page = await context.newPage();
const errors = [];
const audioRequests = [];
page.on("pageerror", (e) => errors.push(e.message));
page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
await page.route("**/download?format=audio*", async (route) => {
  const url = new URL(route.request().url());
  const range = route.request().headers().range;
  audioRequests.push({ signed: url.searchParams.has("signed"), range: range ?? null });
  const m = /bytes=(\d+)-(\d*)/.exec(range ?? "");
  if (!m) return route.fulfill({ status: 200, body: wav, headers: { "content-type": "audio/wav", "accept-ranges": "bytes" } });
  const start = Number(m[1]);
  const end = m[2] ? Number(m[2]) : wav.length - 1;
  return route.fulfill({
    status: 206,
    body: wav.subarray(start, end + 1),
    headers: { "content-type": "audio/wav", "accept-ranges": "bytes", "content-range": `bytes ${start}-${end}/${wav.length}` },
  });
});

for (const id of ["turns-new", "turns-no-audio", "turns-old-heat4"]) {
  for (const width of [375, 768, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto(`${base}/dashboard/sessions/${id}`, { waitUntil: "networkidle" });
    const facts = await page.evaluate(() => {
      const buttons = [...document.querySelectorAll("[aria-label=Conversation] button")];
      return {
        overflow_px: document.documentElement.scrollWidth - document.documentElement.clientWidth,
        controls: buttons.length,
        first: buttons.slice(0, 3).map((b) => b.getAttribute("aria-label")),
        min_height_px: buttons.length ? Math.min(...buttons.map((b) => Math.round(b.getBoundingClientRect().height))) : null,
        text_times: [...document.querySelectorAll("[aria-label=Conversation] h3 span:not([aria-hidden])")].map((s) => s.textContent).slice(0, 3),
      };
    });
    log("detail", { id, width, ...facts });
    await page.locator("section[aria-labelledby=session-transcript-heading]").screenshot({ path: `${out}/${id}-transcript-${width}.png` });
    if (id === "turns-new") await page.screenshot({ path: `${out}/${id}-${width}.png`, fullPage: true });
  }
}

// Seek: each press must play from the turn's first word (speech_start_s).
await page.setViewportSize({ width: 1440, height: 900 });
await page.clock.install();
await page.goto(`${base}/dashboard/sessions/turns-new`, { waitUntil: "networkidle" });
const audio = page.locator("#session-audio");
async function press(label) {
  await page.getByRole("button", { name: label }).click();
  await page.waitForFunction(() => {
    const a = document.getElementById("session-audio");
    return !a.paused && a.readyState >= 3;
  }, null, { timeout: 15000 });
  const at = await audio.evaluate((a) => a.currentTime);
  await audio.evaluate((a) => a.pause());
  return +at.toFixed(3);
}
const expected = { "Play from 0:07, Speaker 3": 7.87, "Play from 0:22, Speaker 2": 22.62 };
for (const [label, want] of Object.entries(expected)) {
  const got = await press(label);
  log("seek", { label, want, got, within_0_3: got >= want - 0.05 && got - want <= 0.3 });
}
// Past the link's 60 s lifetime on the page clock, then a turn earlier on.
await page.clock.fastForward(75_000);
const before = audioRequests.length;
const got = await press("Play from 0:05, Speaker 2");
log("seek-after-expiry", { want: 5.95, got, within_0_3: got >= 5.9 && got - 5.95 <= 0.3, new_requests: audioRequests.slice(before) });

// Keyboard: Enter on a focused time plays from it; the ring is visible.
await page.goto(`${base}/dashboard/sessions/turns-new`, { waitUntil: "networkidle" });
const order = [];
for (let i = 0; i < 30; i++) {
  await page.keyboard.press("Tab");
  order.push(await page.evaluate(() => {
    const el = document.activeElement;
    const s = getComputedStyle(el);
    return `${el.tagName}:${(el.getAttribute("aria-label") || el.textContent || "").trim().slice(0, 32)}|${s.outlineStyle} ${s.outlineWidth}`;
  }));
  if (order.at(-1).startsWith("BUTTON:Play from 0:05")) break;
}
log("tab-order", order);
await page.screenshot({ path: `${out}/focus-1440.png`, clip: await page.evaluate(() => {
  const r = document.activeElement.closest("li").getBoundingClientRect();
  return { x: Math.max(0, r.x - 20), y: Math.max(0, r.y - 20), width: Math.min(900, r.width + 40), height: r.height + 40 };
}) });
await page.keyboard.press("Enter");
await page.waitForFunction(() => !document.getElementById("session-audio").paused, null, { timeout: 15000 });
log("enter-plays", { at: await audio.evaluate((a) => +a.currentTime.toFixed(3)), focus_kept: await page.evaluate(() => document.activeElement.getAttribute("aria-label")) });
log("audio-requests", { total: audioRequests.length, signed: audioRequests.filter((r) => r.signed).length });
log("errors", errors);
await browser.close();
