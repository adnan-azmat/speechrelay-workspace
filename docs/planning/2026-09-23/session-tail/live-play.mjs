// #233 live pass: stream real recordings through play.speechrelay.online,
// headless, with each WAV as the microphone, signed in from the owner's saved
// session. Records every worker event and every audio frame the page sent,
// with page-clock times, and what the page shows after Finish.
//
//   node live-play.mjs <session.json> <out-dir> <clip.wav>... [--repeats 3]
import { mkdirSync, writeFileSync } from "node:fs";
import { basename } from "node:path";
import { createRequire } from "node:module";
const require = createRequire("/home3/adnan/repos/SpeechRelay/speechrelay-play/package.json");
const { chromium } = require("@playwright/test");

const PLAY = "https://play.speechrelay.online/";
const APP = "https://app.speechrelay.online";
const args = process.argv.slice(2);
const repeats = args.includes("--repeats") ? Number(args[args.indexOf("--repeats") + 1]) : 3;
const [sessionFile, outDir, ...rest] = args.filter((a, i) => a !== "--repeats" && args[i - 1] !== "--repeats");
mkdirSync(outDir, { recursive: true });

// Wrap WebSocket before the page's own code runs. Only the worker socket
// carries the dicon.v1 subprotocol.
const RECORDER = () => {
  const Native = window.WebSocket;
  window.__trace = { received: [], sent: [], opened: null };
  window.WebSocket = class extends Native {
    constructor(url, protocols) {
      super(url, protocols);
      if (![].concat(protocols ?? []).includes("dicon.v1")) return;
      window.__trace.opened = performance.now();
      this.addEventListener("message", (m) => {
        if (typeof m.data === "string") window.__trace.received.push([performance.now(), m.data]);
      });
      const send = this.send.bind(this);
      this.send = (data) => {
        window.__trace.sent.push([performance.now(), typeof data === "string" ? data : data.byteLength ?? data.size]);
        return send(data);
      };
    }
  };
};

async function remainingSeconds(context) {
  const r = await context.request.get(`${APP}/api/playground/account`, { headers: { Origin: PLAY.slice(0, -1) } });
  const body = await r.json();
  if (body.signed_in !== true) throw new Error("the saved session is not signed in");
  return body.remaining_seconds;
}

for (const wav of rest) {
  for (let run = 0; run < repeats; run++) {
    const name = `${basename(wav, ".wav")}-${run}`;
    const browser = await chromium.launch({
      args: [
        "--use-fake-ui-for-media-stream",
        "--use-fake-device-for-media-stream",
        `--use-file-for-fake-audio-capture=${wav}%noloop`,
        "--autoplay-policy=no-user-gesture-required",
      ],
    });
    const context = await browser.newContext({ storageState: sessionFile, viewport: { width: 1440, height: 900 } });
    await context.grantPermissions(["microphone"], { origin: PLAY.slice(0, -1) });
    const before = await remainingSeconds(context);
    if (before !== null && before < 130) throw new Error(`only ${before} s of allowance left`);
    const page = await context.newPage();
    const errors = [];
    page.on("console", (m) => m.type() === "error" && errors.push(m.text().slice(0, 200)));
    await page.addInitScript(RECORDER);
    await page.goto(PLAY, { waitUntil: "networkidle" });
    const start = page.getByRole("button", { name: "Start microphone" });
    await start.waitFor({ timeout: 30_000 });
    await start.click();
    const clicked = await page.evaluate(() => performance.now());
    // The fake microphone plays the file once from capture start; Finish just
    // after it ends, as a person would.
    const seconds = Number(process.env.CLIP_SECONDS ?? 120);
    await page.waitForTimeout((seconds + 1.5) * 1000);
    const finish = page.getByRole("button", { name: "Finish session" });
    try {
      await finish.click({ timeout: 10_000 });
    } catch (error) {
      await page.screenshot({ path: `${outDir}/${name}-no-finish.png`, fullPage: true });
      const main = await page.evaluate(() => document.querySelector("main")?.innerText);
      writeFileSync(`${outDir}/${name}-no-finish.txt`, main ?? "");
      throw error;
    }
    const finished = await page.evaluate(() => performance.now());
    // Wait for completion only: any other h2 (such as "How it works") is
    // already on the page, so racing it captured the page before the final
    // transcript arrived (#234).
    const outcome = await page
      .getByRole("heading", { name: "Session complete" })
      .waitFor({ timeout: 90_000 })
      .then(() => "complete")
      .catch(() => "timeout");
    await page.waitForTimeout(1500);
    const trace = await page.evaluate(() => window.__trace);
    const shown = await page.evaluate(() => ({
      status: document.querySelector("#playground-status")?.textContent?.trim(),
      main: document.querySelector("main")?.innerText,
    }));
    await page.screenshot({ path: `${outDir}/${name}.png`, fullPage: true });
    writeFileSync(`${outDir}/${name}.json`, JSON.stringify({ name, wav, clicked, finished, outcome, errors, allowance_before_s: before, trace, shown }));
    console.log(`${name}: ${outcome}; events=${trace.received.length} frames=${trace.sent.length} errors=${errors.length}`);
    await browser.close();
  }
}
