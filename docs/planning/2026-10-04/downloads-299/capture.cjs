// #299: failed and successful downloads on the real HistoryPanel and
// SessionDetail, at 375/768/1440 px, driven by keyboard. The download route's
// answers are Playwright routes; the signed storage link is a routed https
// URL. node capture.cjs <fixture-dir> <shots-dir> <port>
const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");
const root = path.resolve(__dirname, "../../../..");
const { chromium, expect } = require(
  root + "/speechrelay-play/node_modules/@playwright/test",
);
const [dir, shots, port] = process.argv.slice(2);
fs.mkdirSync(shots, { recursive: true });
const types = { ".js": "text/javascript", ".css": "text/css", ".woff2": "font/woff2" };
const server = http
  .createServer((req, res) => {
    let file = path.join(dir, new URL(req.url, "http://x").pathname);
    if (fs.existsSync(file) && fs.statSync(file).isDirectory())
      file = path.join(file, "index.html");
    if (!fs.existsSync(file)) return res.writeHead(404).end();
    res.writeHead(200, { "content-type": types[path.extname(file)] || "text/html" });
    fs.createReadStream(file).pipe(res);
  })
  .listen(Number(port), "127.0.0.1");
const base = `http://127.0.0.1:${port}`;
const SIGNED = "https://account.blob.core.windows.net/content/fixture.wav?sig=x";
const failure = (status) => (route) =>
  route.fulfill({
    status,
    contentType: "application/json",
    body: JSON.stringify({ error: { code: String(status), message: "raw API JSON" } }),
  });

(async () => {
  const browser = await chromium.launch();
  process.on("exit", () => browser.close());
  const results = [];
  for (const width of [375, 768, 1440]) {
    const context = await browser.newContext({
      viewport: { width, height: 900 },
      reducedMotion: "reduce",
      acceptDownloads: true,
    });
    const page = await context.newPage();
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    const requests = [];
    page.on("request", (r) => r.url().includes("/download") && requests.push(r.url().replace(base, "")));
    const focused = () =>
      page.evaluate(() => {
        const el = document.activeElement;
        return { text: el.textContent.trim(), outline: getComputedStyle(el).outlineStyle };
      });
    const press = async (locator) => {
      await locator.focus();
      await page.keyboard.press("Enter");
    };

    // History: transcript 401.
    console.log("goto");
    await page.goto(`${base}/dashboard/sessions/`);
    console.log("loaded", await page.title());
    await expect(page.getByRole("heading", { name: "Session history" })).toBeVisible();
    await page.route("**/api/sessions/fixture-session/download", failure(401));
    const transcript = page.getByRole("link", { name: "Download transcript", exact: true }).first();
    console.log("press");
    await press(transcript);
    console.log("pressed", page.url());
    const alert = page.getByRole("alert").first();
    await expect(alert).toContainText("Your sign-in has ended");
    console.log("step", results.length, width);
    results.push({
      width, case: "history transcript 401", url: page.url().replace(base, ""),
      historyStillShown: await page.getByRole("heading", { name: "Session history" }).count() === 1,
      alert: await alert.innerText(),
      signIn: await alert.getByRole("link").getAttribute("href"),
      focus: await focused(),
    });
    await page.screenshot({ path: `${shots}/history-401-${width}.png`, fullPage: true });

    // History: audio 503, then a duplicate press while a request is out.
    await page.unroute("**/api/sessions/fixture-session/download");
    let release;
    const held = new Promise((r) => (release = r));
    await page.route("**/api/sessions/fixture-session/download?format=audio&link=1", async (route) => {
      await held;
      await failure(503)(route);
    });
    const audio = page.getByRole("link", { name: "Download audio", exact: true }).first();
    const before = requests.length;
    await press(audio);
    await page.keyboard.press("Enter");
    await page.waitForTimeout(300);
    const ariaDisabled = await audio.getAttribute("aria-disabled");
    release();
    const prepared = page.getByRole("alert").filter({ hasText: "could not be prepared" });
    await expect(prepared).toHaveCount(1);
    console.log("step", results.length, width);
    results.push({
      width, case: "history audio 503 with a second press while busy",
      requestsSent: requests.length - before, ariaDisabledWhileBusy: ariaDisabled,
      url: page.url().replace(base, ""), alert: await prepared.innerText(),
    });
    await page.screenshot({ path: `${shots}/history-503-${width}.png`, fullPage: true });

    // History: a successful transcript and audio download leave the page as is.
    await page.unroute("**/api/sessions/fixture-session/download?format=audio&link=1");
    await page.route("**/api/sessions/fixture-session/download", (route) =>
      route.fulfill({
        status: 200, contentType: "text/plain; charset=utf-8",
        headers: { "content-disposition": 'attachment; filename="fixture-session.txt"' },
        body: "Speaker 1: hello\n",
      }));
    const [text] = await Promise.all([page.waitForEvent("download"), press(transcript)]);
    await page.route("**/api/sessions/fixture-session/download?format=audio&link=1", (route) =>
      route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ url: SIGNED }) }));
    await page.route(SIGNED, (route) =>
      route.fulfill({
        status: 200, contentType: "audio/wav",
        headers: { "content-disposition": 'attachment; filename="fixture-session.wav"' },
        body: Buffer.from("RIFF"),
      }));
    const [wav] = await Promise.all([page.waitForEvent("download"), press(audio)]);
    console.log("step", results.length, width);
    results.push({
      width, case: "history successes",
      transcript: { name: text.suggestedFilename(), body: fs.readFileSync(await text.path(), "utf8") },
      audio: { name: wav.suggestedFilename(), url: wav.url() },
      url: page.url().replace(base, ""), alerts: await page.getByRole("alert").count(),
    });
    await page.unrouteAll();

    // Session page: JSONL 404, audio link stalled past the bound (1440 only),
    // and the player's fallback after the audio fails to load.
    await page.goto(`${base}/dashboard/sessions/fixture-session/`);
    await expect(page.getByRole("heading", { name: "Session", exact: true })).toBeVisible();
    await page.route("**/api/sessions/fixture-session/download?format=json", failure(404));
    await press(page.getByRole("link", { name: "Transcript data", exact: true }));
    await expect(page.getByRole("alert").first()).toContainText("no longer available");
    console.log("step", results.length, width);
    results.push({
      width, case: "session JSONL 404", url: page.url().replace(base, ""),
      alert: await page.getByRole("alert").first().innerText(), focus: await focused(),
    });
    await page.screenshot({ path: `${shots}/session-404-${width}.png`, fullPage: true });
    if (width === 1440) {
      await page.route("**/api/sessions/fixture-session/download?format=audio&link=1", () => {});
      const started = Date.now();
      await press(page.getByRole("link", { name: "Audio", exact: true }));
      await expect(page.getByText("could not be prepared")).toBeVisible({ timeout: 30_000 });
      console.log("step", results.length, width);
      results.push({ width, case: "session audio stalled", settledAfterMs: Date.now() - started });
    }
    await page.unrouteAll();
    await page.route(/download\?format=audio(&signed=\d+)?$/, failure(404));
    await page.locator("audio").evaluate((e) => e.play().catch(() => {}));
    const fallback = page.getByRole("link", { name: "download the audio", exact: true });
    await expect(fallback).toBeVisible({ timeout: 15_000 });
    await page.route("**/download?format=audio&link=1", failure(404));
    await press(fallback);
    await expect(page.getByText("This recording is no longer available")).toBeVisible();
    console.log("step", results.length, width);
    results.push({
      width, case: "player fallback 404", url: page.url().replace(base, ""),
      alerts: await page.getByRole("alert").allInnerTexts(),
    });
    await page.screenshot({ path: `${shots}/player-fallback-${width}.png`, fullPage: true });
    console.log("step", results.length, width);
    results.push({ width, case: "page errors", errors });
    await context.close();
  }
  fs.writeFileSync(path.join(shots, "results.json"), JSON.stringify(results, null, 1) + "\n");
  await browser.close();
  server.close();
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
