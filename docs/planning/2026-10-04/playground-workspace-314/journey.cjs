// Captures the playground's whole journey (prepare -> live -> result ->
// restart) at 375/768/1440 px against a local production build on :3100 with
// the e2e fake socket. Fixture evidence only: no worker, token or storage.
// Usage: node journey.cjs <label>   (writes screenshots/<label>/ and <label>.json)
const fs = require("fs"), path = require("path");
const root = path.resolve(__dirname, "../../../..");
const play = root + "/speechrelay-play";
const ts = require(play + "/node_modules/typescript");
require.extensions[".ts"] = (mod, file) =>
  mod._compile(ts.transpileModule(fs.readFileSync(file, "utf8"), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, esModuleInterop: true } }).outputText, file);
const { chromium, expect } = require(play + "/node_modules/@playwright/test");
const { installFakeSocket, stubApi, SIGNED_IN, SIGNED_OUT } = require(play + "/e2e/fixtures.ts");

const label = process.argv[2] || "after";
const out = path.join(__dirname, "screenshots", label);
fs.mkdirSync(out, { recursive: true });
const rows = [];
const heights = { 375: 812, 768: 1024, 1440: 900 };
const recordedToken = { body: { token: "test-only-value", expires_at: "2099-01-01T00:00:00.000Z", store_content: true, retention_seconds: 2592000 } };

async function open(browser, width, { token, accounts = [SIGNED_IN] } = {}) {
  const context = await browser.newContext({ baseURL: "http://127.0.0.1:3100", viewport: { width, height: heights[width] }, reducedMotion: "reduce", acceptDownloads: true });
  await context.grantPermissions(["microphone"], { origin: "http://127.0.0.1:3100" });
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await installFakeSocket(page);
  await stubApi(page, token, accounts);
  await page.goto("/", { waitUntil: "networkidle" });
  return { context, page, errors };
}
const drive = (page, event) => page.evaluate((e) => window.__driveSocket(e), event);
async function shot(page, name, width, full = false) {
  await page.evaluate(async () => { await document.fonts.ready; await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))); });
  await page.screenshot({ path: `${out}/${name}-${width}.png`, fullPage: full });
}
// Where the first transcript word sits relative to the first screen.
async function firstWords(page) {
  return page.evaluate(() => {
    const turn = document.querySelector('[aria-label="Conversation"] li p');
    const r = turn?.getBoundingClientRect();
    return { firstWordTop: r ? Math.round(r.top) : null, viewport: innerHeight, inFirstScreen: !!r && r.top < innerHeight, pageScrollWidth: document.documentElement.scrollWidth, innerWidth };
  });
}
async function startLive(page) {
  await page.getByRole("button", { name: "Start microphone" }).click();
  await expect.poll(() => page.evaluate(() => window.__playwrightSockets.length)).toBeGreaterThan(0);
  await drive(page, { type: "session.accepted" });
  await expect(page.getByRole("button", { name: "Finish session" })).toBeVisible();
}
async function eightSpeakers(page) {
  await page.evaluate(() => {
    const words = "we should decide who takes the first draft before the review on Thursday".split(" ");
    for (let i = 0; i < 8; i++) {
      window.__driveSocket({ type: "speaker.update", speaker: `speaker_${i}`, status: i === 6 ? "candidate" : i === 7 ? "suppressed" : "admitted" });
      window.__driveSocket({ type: "transcript.partial", speaker: `speaker_${i}`, revision: 1, stable_prefix_words: 0, appended: [`Voice${i + 1}:`, ...words.slice(0, 6 + i)], open_word: i === 7 ? "Thursday" : "", audio_end_s: i * 4 + 1 });
    }
    window.__driveSocket({ type: "transcript.partial", speaker: "unknown", revision: 1, stable_prefix_words: 0, appended: ["Unattributed", "words", "stay", "visible"], open_word: "", audio_end_s: 40 });
  });
  await expect(page.getByRole("region", { name: "Conversation" })).toContainText("Unattributed");
}
async function focusOrder(page, steps = 14) {
  const seen = [];
  await page.evaluate(() => document.activeElement?.blur());
  for (let i = 0; i < steps; i++) {
    await page.keyboard.press("Tab");
    seen.push(await page.evaluate(() => {
      const el = document.activeElement;
      const ring = el ? getComputedStyle(el).outlineStyle : "";
      return `${el?.tagName}:${(el?.getAttribute("aria-label") || el?.textContent || "").trim().slice(0, 40)}${ring && ring !== "none" ? " [ring]" : ""}`;
    }));
  }
  return seen;
}

(async () => {
  const browser = await chromium.launch({ args: ["--use-fake-ui-for-media-stream", "--use-fake-device-for-media-stream"] });
  for (const width of [375, 768, 1440]) {
    // Prepare, signed out and signed in.
    let { context, page, errors } = await open(browser, width, { accounts: [SIGNED_OUT] });
    await shot(page, "prepare-signed-out", width); await shot(page, "prepare-signed-out-full", width, true);
    await context.close();
    ({ context, page, errors } = await open(browser, width));
    await shot(page, "prepare-signed-in", width); await shot(page, "prepare-signed-in-full", width, true);
    rows.push({ width, state: "prepare-signed-in", tab: await focusOrder(page, 12) });
    await context.close();
    ({ context, page, errors } = await open(browser, width, { accounts: [{ ...SIGNED_IN, remaining_seconds: 0 }] }));
    await shot(page, "prepare-exhausted", width);
    await context.close();

    // Live: two speakers, then eight plus unknown with candidate/suppressed.
    ({ context, page, errors } = await open(browser, width));
    await startLive(page);
    await drive(page, { type: "transcript.partial", speaker: "speaker_0", revision: 1, stable_prefix_words: 0, appended: "Thanks for joining, shall we start with the budget".split(" "), open_word: "numbers", audio_end_s: 3 });
    await drive(page, { type: "transcript.partial", speaker: "speaker_1", revision: 1, stable_prefix_words: 0, appended: "Yes, I have the summary ready".split(" "), open_word: "", audio_end_s: 6 });
    await shot(page, "live-two", width);
    rows.push({ width, state: "live-two", ...(await firstWords(page)), errors: [...errors] });
    await eightSpeakers(page);
    await shot(page, "live-eight", width); await shot(page, "live-eight-full", width, true);
    rows.push({ width, state: "live-eight", ...(await firstWords(page)), tab: await focusOrder(page, 10) });
    // Finish -> confirmed result (unrecorded).
    await page.getByRole("button", { name: "Finish session" }).click();
    await drive(page, { type: "session.completed", reason: "end_of_stream" });
    await expect(page.getByRole("heading", { name: "Session complete" })).toBeFocused();
    await shot(page, "result-unrecorded", width); await shot(page, "result-unrecorded-full", width, true);
    rows.push({ width, state: "result-unrecorded", focused: await page.evaluate(() => document.activeElement?.textContent), tab: await focusOrder(page, 12), ...(await firstWords(page)) });
    // Restart -> prepare, focus on Start.
    await page.getByRole("button", { name: "Clear transcript and start over" }).click();
    await expect(page.getByRole("button", { name: "Start microphone" })).toBeVisible();
    rows.push({ width, state: "restart", focused: await page.evaluate(() => document.activeElement?.textContent?.trim()) });
    await shot(page, "restart", width);
    await context.close();

    // Recorded result.
    ({ context, page, errors } = await open(browser, width, { token: recordedToken }));
    await startLive(page);
    await drive(page, { type: "transcript.final", speaker: "speaker_0", text: "Thanks for joining, shall we start with the budget numbers" });
    await drive(page, { type: "transcript.final", speaker: "speaker_1", text: "Yes, I have the summary ready" });
    await page.getByRole("button", { name: "Finish session" }).click();
    await drive(page, { type: "session.completed", reason: "end_of_stream" });
    await expect(page.getByRole("heading", { name: "Session complete" })).toBeVisible();
    await shot(page, "result-recorded", width);
    await context.close();

    // No speech, and stopped (unconfirmed wording).
    ({ context, page, errors } = await open(browser, width));
    await startLive(page);
    await page.getByRole("button", { name: "Finish session" }).click();
    await drive(page, { type: "session.completed", reason: "end_of_stream" });
    await expect(page.getByRole("heading", { name: "No speech was transcribed" })).toBeVisible();
    await shot(page, "result-no-speech", width);
    await context.close();
    ({ context, page, errors } = await open(browser, width));
    await startLive(page);
    await drive(page, { type: "transcript.final", speaker: "speaker_0", text: "We were cut off before the end" });
    await page.getByRole("button", { name: "Stop without final transcript" }).click();
    await expect(page.getByRole("heading", { name: "Session stopped" })).toBeVisible();
    await shot(page, "result-stopped", width);
    await context.close();
  }
  await browser.close();
  fs.writeFileSync(path.join(__dirname, `${label}.json`), JSON.stringify(rows, null, 2) + "\n");
  console.log(JSON.stringify(rows.filter((r) => r.state !== "prepare-signed-in"), null, 1));
  process.exit(0);
})().catch((e) => { console.error(e); process.exit(1); });
