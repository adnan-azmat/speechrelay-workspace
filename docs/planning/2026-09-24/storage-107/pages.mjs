// Signed-out and signed-in playground states with the fleet up (#129, #130),
// at 375, 768 and 1440px. No microphone is requested and no grant is spent.
//
//   node pages.mjs <proof out-dir>
import { createRequire } from "node:module";
const require = createRequire("/home3/adnan/repos/SpeechRelay/speechrelay-play/package.json");
const { chromium } = require("@playwright/test");

const out = process.argv[2];
const log = (k, v) => console.log(new Date().toISOString(), k, JSON.stringify(v));
const browser = await chromium.launch();
for (const [who, storageState] of [["signed-out", undefined], ["signed-in", `${out}/state.json`]]) {
  for (const width of [375, 768, 1440]) {
    const context = await browser.newContext({ storageState, viewport: { width, height: 900 } });
    let asked = false;
    context.on("page", () => {});
    const page = await context.newPage();
    await page.exposeFunction("__mic", () => { asked = true; });
    await page.addInitScript(() => {
      const gum = navigator.mediaDevices?.getUserMedia?.bind(navigator.mediaDevices);
      if (gum) navigator.mediaDevices.getUserMedia = (c) => { window.__mic(); return gum(c); };
    });
    await page.goto("https://play.speechrelay.online/", { waitUntil: "networkidle" });
    const signIn = page.getByRole("link", { name: /Sign in with Google or GitHub/ }).or(page.getByRole("button", { name: /Sign in with Google or GitHub/ }));
    const start = page.getByRole("button", { name: "Start microphone" });
    const state = {
      signIn: await signIn.count(), start: await start.count(),
      unavailable: (await page.locator("main").innerText()).includes("unavailable"),
      header: (await page.locator("header").innerText()).replace(/\s+/g, " ").slice(0, 120),
      overflow: await page.evaluate(() => document.documentElement.scrollWidth > innerWidth),
    };
    if (who === "signed-out" && state.signIn) {
      const href = await signIn.first().getAttribute("href");
      state.signInTarget = href && new URL(href, page.url()).origin + new URL(href, page.url()).pathname;
      await signIn.first().focus();
      state.focusVisible = await page.evaluate(() => getComputedStyle(document.activeElement).outlineStyle !== "none");
    }
    state.micAsked = asked;
    await page.screenshot({ path: `${out}/${who}-${width}.png`, fullPage: true });
    log(`${who}@${width}`, state);
    await context.close();
  }
}
await browser.close();
