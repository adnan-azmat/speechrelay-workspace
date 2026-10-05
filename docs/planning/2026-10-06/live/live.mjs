// Live pass for #330, #331 and #332 on production, signed out and as the
// exempt test user (run `live.mjs login --as exempt` first; its saved state
// is loaded, never printed). No fleet window is needed: nothing starts a
// session. Writes screenshots and report.json to the given folder.
//
//   node live.mjs <out dir>
import { createRequire } from "node:module";
import { homedir } from "node:os";
const require = createRequire("/home3/adnan/repos/SpeechRelay/speechrelay-play/package.json");
const { chromium } = require("@playwright/test");

const out = process.argv[2];
const PLAY = "https://play.speechrelay.online";
const WWW = "https://www.speechrelay.online";
const state = `${homedir()}/.cache/speechrelay-live/exempt-state.json`;
const SIGN_IN_LINE = "Sign in with Google or GitHub to start.";
const report = [];

async function visit(browser, who, url, name, width) {
  const context = await browser.newContext(who === "exempt" ? { storageState: state } : {});
  const page = await context.newPage();
  await page.setViewportSize({ width, height: 900 });
  const accountRequests = [];
  page.on("request", (r) => { if (r.url().endsWith("/api/playground/account")) accountRequests.push(r.url()); });
  const audio = [];
  page.on("response", async (r) => { if (r.url().includes("/audio/")) audio.push(`${new URL(r.url()).pathname} ${r.status()}`); });
  await page.goto(url, { waitUntil: "networkidle" });
  const text = (loc) => loc.innerText().then((t) => t.replace(/\s+/g, " ").trim()).catch(() => "");
  const row = {
    name, who, width,
    signInLine: await page.getByText(SIGN_IN_LINE, { exact: true }).count(),
    header: await text(page.getByRole("navigation", { name: "Account" })),
    footer: await text(page.getByRole("navigation", { name: "Access" })),
    speakers: await page.locator("[data-speaker]").evaluateAll((els) => els.map((e) => `${e.getAttribute("data-turn")}=${e.getAttribute("data-speaker")}`)),
    audioSrc: await page.locator("audio").evaluateAll((els) => els.map((e) => e.getAttribute("src"))),
    audio,
    accountRequests: accountRequests.length,
    scrollWidth: await page.evaluate(() => document.documentElement.scrollWidth),
  };
  if (width < 769 && (await page.getByRole("button", { name: "Menu" }).count())) {
    await page.getByRole("button", { name: "Menu" }).click();
    row.headerMenu = await text(page.getByRole("navigation", { name: "Account" }));
    await page.screenshot({ path: `${out}/${name}-menu.png` });
    await page.keyboard.press("Escape");
    row.focusAfterEscape = await page.evaluate(() => document.activeElement?.textContent?.trim());
  }
  await page.screenshot({ path: `${out}/${name}.png`, fullPage: true });
  report.push(row);
  await context.close();
}

const browser = await chromium.launch();
for (const who of ["signed-out", "exempt"])
  for (const width of [375, 768, 1440]) {
    await visit(browser, who, `${PLAY}/`, `play-home-${who}-${width}`, width);
    await visit(browser, who, `${PLAY}/no-such-page`, `play-404-${who}-${width}`, width);
  }
for (const width of [375, 768, 1440]) await visit(browser, "signed-out", `${WWW}/`, `www-home-${width}`, width);
// The replay's audio: both hosts must serve the same three-voice recording.
const ctx = await browser.newContext();
const bytes = {};
for (const origin of [PLAY, WWW]) {
  const r = await ctx.request.get(`${origin}/audio/conversation-cafe.mp3`);
  const body = await r.body();
  const { createHash } = await import("node:crypto");
  bytes[origin] = `${r.status()} ${body.length} ${createHash("sha256").update(body).digest("hex").slice(0, 16)}`;
}
const old = await ctx.request.get(`${PLAY}/audio/conversation-cafe-playground.mp3`);
bytes.oldPlaygroundAsset = old.status();
report.push({ audioFiles: bytes });
await browser.close();
const { writeFileSync } = await import("node:fs");
writeFileSync(`${out}/report.json`, JSON.stringify(report, null, 1));
console.log(JSON.stringify(report, null, 1));
process.exit(0);
