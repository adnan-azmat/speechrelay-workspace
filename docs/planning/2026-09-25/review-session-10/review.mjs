// #108 and #172 on production, as the exempt test user, reusing the saved
// test-login cookie (a fresh test login would revoke the one the API checks use).
//
//   node review.mjs <long-session-id> <session-to-delete> --out <dir>
//
// Live: the list, the detail page, the transcript by keyboard, the real delete.
// Fixture (the live page with one /api/sessions answer replaced, because
// production cannot produce it on demand): loading, empty, failed sync, a
// failed refresh, a failed delete. Each log line says which.
import { homedir } from "node:os";
import { createRequire } from "node:module";
const require = createRequire("/home3/adnan/repos/SpeechRelay/speechrelay-play/package.json");
const { chromium } = require("@playwright/test");

const APP = "https://app.speechrelay.online";
const argv = process.argv.slice(2);
const i = argv.indexOf("--out");
const outDir = i < 0 ? "." : argv.splice(i, 2)[1];
const [longId, deleteId] = argv;
const state = `${process.env.LIVE_STATE_DIR ?? `${homedir()}/.cache/speechrelay-live`}/exempt-state.json`;
const log = (k, v) => console.log(new Date().toISOString(), k, JSON.stringify(v));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const LIST = /\/api\/sessions(\?|$)/;

const browser = await chromium.launch();
const context = await browser.newContext({ storageState: state, viewport: { width: 1440, height: 900 } });
const page = await context.newPage();
const errors = [];
page.on("pageerror", (e) => errors.push(e.message));
const section = () => page.locator("section[aria-labelledby='session-history-heading']");
const text = async () => (await section().innerText()).replace(/\s+/g, " ").slice(0, 400);
const overflow = () => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
const shot = (name) => page.screenshot({ path: `${outDir}/${name}.png`, fullPage: true });
const settle = () => section().getByRole("button", { name: /Check again/ }).waitFor({ timeout: 60000 });

// Live list at three widths.
for (const width of [375, 768, 1440]) {
  await page.setViewportSize({ width, height: 900 });
  await page.goto(`${APP}/dashboard/sessions`, { waitUntil: "networkidle" });
  await settle();
  log("list-live", { width, overflow_px: await overflow(), rows: await section().locator("li").count(), text: await text() });
  await shot(`history-${width}`);
}
await page.setViewportSize({ width: 1440, height: 900 });

// The first list is server-rendered; every later state comes from the
// client's own request, which Check again makes.
const check = async () => {
  await page.goto(`${APP}/dashboard/sessions`, { waitUntil: "networkidle" });
  await settle();
  await section().getByRole("button", { name: "Check again" }).click();
};
await page.route(LIST, async (route) => { await sleep(4000); await route.continue(); });
await check();
await sleep(1000);
log("loading-fixture", { status: await section().locator("[role=status]").first().innerText(), button: await section().getByRole("button", { name: /Checking|Check again/ }).innerText() });
await shot("history-loading-1440");
await section().getByText("Session history checked.").waitFor({ timeout: 30000 });
await page.unroute(LIST);

const fulfil = (body) => page.route(LIST, (route) => route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify(body) }));
await fulfil({ sessions: [], sync: "complete", sync_progress: { status: "complete" }, next_cursor: null });
await check();
await section().getByText("Session history checked.").waitFor({ timeout: 15000 });
log("empty-fixture", { rows: await section().locator("li").count(), text: await text() });
await shot("history-empty-1440");
await page.unroute(LIST);
const real = await (await context.request.get(`${APP}/api/sessions`)).json();
await fulfil({ ...real, sync: "failed", sync_progress: null });
await check();
await section().getByText("Session history checked.").waitFor({ timeout: 15000 });
log("failed-sync-with-rows-fixture", { rows: await section().locator("li").count(), text: await text() });
await shot("history-failed-sync-1440");
await page.unroute(LIST);
await fulfil({ sessions: [], sync: "failed", sync_progress: null, next_cursor: null });
await check();
await section().getByText("Session history checked.").waitFor({ timeout: 15000 });
log("failed-sync-empty-fixture", { says_no_sessions: (await text()).includes("No sessions stored yet"), text: await text() });
await page.unroute(LIST);

// A refresh that fails keeps the list.
await page.goto(`${APP}/dashboard/sessions`, { waitUntil: "networkidle" });
await settle();
const rowsBefore = await section().locator("li").count();
await page.route(LIST, (route) => route.abort());
await section().getByRole("button", { name: "Check again" }).click();
await section().getByText(/Could not refresh session history/).waitFor({ timeout: 15000 });
log("refresh-failed-fixture", { rows_before: rowsBefore, rows_after: await section().locator("li").count(), text: await text() });
await shot("history-refresh-failed-1440");
await page.unroute(LIST);

// The long transcript by keyboard (live).
await page.goto(`${APP}/dashboard/sessions`, { waitUntil: "networkidle" });
await settle();
const row = section().locator("li", { has: page.locator(`[id='started-${longId}']`) });
const show = row.getByRole("button", { name: "Show transcript" });
await show.focus();
await page.keyboard.press("Enter");
const pre = page.locator(`pre#transcript-${longId}`);
await pre.waitFor({ timeout: 30000 });
const expanded = await row.getByRole("button", { name: "Hide transcript" }).getAttribute("aria-expanded");
await page.keyboard.press("Tab");
const focusedIsTranscript = await pre.evaluate((el) => el === document.activeElement);
const before = await pre.evaluate((el) => el.scrollTop);
for (let n = 0; n < 5; n++) await page.keyboard.press("PageDown");
const after = await pre.evaluate((el) => el.scrollTop);
const ring = await pre.evaluate((el) => { const s = getComputedStyle(el); return `${s.outlineStyle} ${s.outlineWidth} ${s.outlineColor}`; });
const dims = await pre.evaluate((el) => ({ scrollHeight: el.scrollHeight, clientHeight: el.clientHeight, chars: el.textContent.length }));
log("transcript-keyboard-live", { expanded, focusedIsTranscript, scrollTop: [before, after], ring, ...dims });
for (const width of [375, 768, 1440]) {
  await page.setViewportSize({ width, height: 900 });
  await sleep(300);
  log("transcript-width", { width, overflow_px: await overflow() });
  await pre.screenshot({ path: `${outDir}/transcript-${width}.png` });
}
await page.setViewportSize({ width: 1440, height: 900 });

// Keyboard order through the first row.
await page.goto(`${APP}/dashboard/sessions`, { waitUntil: "networkidle" });
await settle();
await section().getByRole("button", { name: "Check again" }).focus();
const order = [];
for (let n = 0; n < 8; n++) {
  await page.keyboard.press("Tab");
  order.push(await page.evaluate(() => { const a = document.activeElement; const s = getComputedStyle(a); return `${a.tagName.toLowerCase()} "${a.textContent.trim().slice(0, 30)}" ${s.outlineStyle} ${s.outlineWidth}`; }));
}
log("tab-order-live", order);

// A failed delete, pressed twice: one request, the row kept, an alert.
const target = () => section().locator("li", { has: page.locator(`[id='started-${deleteId}']`) });
let deletes = 0;
await page.route(new RegExp(`/api/sessions/${deleteId}$`), (route) => {
  if (route.request().method() !== "DELETE") return route.continue();
  deletes++;
  return sleep(1500).then(() => route.fulfill({ status: 500, contentType: "application/json", body: "{}" }));
});
await target().getByRole("button", { name: "Delete session" }).dblclick();
await section().getByText("Could not delete the session").waitFor({ timeout: 15000 });
log("delete-failed-fixture", { requests: deletes, row_kept: await target().count(), alert: await section().locator("[role=alert]").first().innerText() });
await shot("history-delete-failed-1440");
await page.unroute(new RegExp(`/api/sessions/${deleteId}$`));

// The real delete, from the app's own origin (#132).
const sent = page.waitForRequest((r) => r.method() === "DELETE" && r.url().includes(deleteId));
await target().getByRole("button", { name: "Delete session" }).click();
const request = await sent;
const response = await request.response();
await section().getByText("Session deleted.").waitFor({ timeout: 15000 });
log("delete-live", { origin: request.headers()["origin"], status: response?.status(), row_gone: (await target().count()) === 0 });
const gone = await context.request.get(`${APP}/api/sessions/${deleteId}`);
const audio = await context.request.get(`${APP}/api/sessions/${deleteId}/download?format=audio`, { maxRedirects: 0 });
log("deleted-reads", { get: gone.status(), audio: audio.status() });

// The detail page (live).
for (const width of [375, 768, 1440]) {
  await page.setViewportSize({ width, height: 900 });
  await page.goto(`${APP}/dashboard/sessions/${longId}`, { waitUntil: "networkidle" });
  const main = (await page.locator("main").innerText()).replace(/\s+/g, " ");
  log("detail-live", { width, overflow_px: await overflow(), audio_elements: await page.locator("audio").count(), text: main.slice(0, 700) });
  await shot(`detail-${width}`);
}
const src = await page.locator("audio").first().getAttribute("src").catch(() => null)
  ?? await page.locator("audio source").first().getAttribute("src").catch(() => null);
const redirect = src ? await context.request.get(new URL(src, APP).toString(), { maxRedirects: 0 }) : null;
log("detail-audio-live", { src: src?.replace(longId, "<id>"), status: redirect?.status(), to: redirect?.headers()["location"] ? new URL(redirect.headers()["location"]).hostname : null });
const player = page.locator("audio").first();
await player.focus().catch(() => {});
log("detail-player", { controls: await player.getAttribute("controls"), label: await player.getAttribute("aria-label") });
log("page-errors", errors);
await browser.close();
