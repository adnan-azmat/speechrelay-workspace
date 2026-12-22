// Rendered review of #327-#329 on a local control build over seed-pg.mjs.
// Fixture evidence: rendering, wording and keyboard, not production.
//
//   node review.mjs <base-url> <out-dir>
import { writeFileSync } from "node:fs";
import { createRequire } from "node:module";
const require = createRequire("/home3/adnan/repos/SpeechRelay/speechrelay-play/package.json");
const { chromium } = require("@playwright/test");

const [base, out] = process.argv.slice(2);
const log = (k, v) => console.log(k, JSON.stringify(v));
const browser = await chromium.launch();
const context = await browser.newContext();
await context.addCookies([{ name: "authjs.session-token", value: "review-session-token", url: base }]);
const page = await context.newPage();
const errors = [];
page.on("pageerror", (e) => errors.push(e.message));
page.on("console", (m) => m.type() === "error" && errors.push(m.text()));

const pages = [
  ["overview", "/dashboard"],
  ["recordings", "/dashboard/sessions"],
  ["usage", "/dashboard/usage"],
  ["settings", "/dashboard/settings"],
];
const results = [];
for (const [name, path] of pages) {
  for (const width of [375, 768, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto(base + path, { waitUntil: "networkidle" });
    const facts = await page.evaluate((width) => {
      const main = document.querySelector("main");
      const text = main?.innerText ?? "";
      return {
        overflow_px: document.documentElement.scrollWidth - document.documentElement.clientWidth,
        height_px: document.documentElement.scrollHeight,
        wire: text.match(/speakers_\d|surface_\w+|store_content|mode_mt|\basr\b/g) ?? [],
        history_or_retention: text.match(/[^.\n]*(histor|retention)[^.\n]*/gi) ?? [],
        text: width === 1440 ? text : undefined,
      };
    }, width);
    results.push({ name, width, ...facts, text: undefined });
    log("page", { name, width, overflow_px: facts.overflow_px, height_px: facts.height_px, wire: facts.wire, history_or_retention: facts.history_or_retention });
    if (facts.text) writeFileSync(`${out}/${name}.txt`, facts.text);
    await page.screenshot({ path: `${out}/${name}-${width}.png`, fullPage: true });
  }
}

// Sign-in page, signed out.
const anon = await browser.newContext();
const ap = await anon.newPage();
for (const width of [375, 768, 1440]) {
  await ap.setViewportSize({ width, height: 900 });
  await ap.goto(base + "/signin", { waitUntil: "networkidle" });
  if (width === 1440) writeFileSync(`${out}/signin.txt`, await ap.locator("main").innerText());
  await ap.screenshot({ path: `${out}/signin-${width}.png`, fullPage: true });
}

// Keyboard: Tab from the top of Usage to the disclosure, open it with Enter,
// close it with Space; the ring must be drawn on the summary.
await page.setViewportSize({ width: 375, height: 900 });
await page.goto(base + "/dashboard/usage", { waitUntil: "networkidle" });
const stops = [];
for (let i = 0; i < 40; i++) {
  await page.keyboard.press("Tab");
  const stop = await page.evaluate(() => {
    const el = document.activeElement;
    const style = getComputedStyle(el);
    return { tag: el.tagName, text: (el.innerText || el.getAttribute("aria-label") || "").trim().slice(0, 60), ring: style.outlineStyle !== "none" && style.outlineWidth !== "0px" };
  });
  stops.push(stop);
  if (stop.tag === "SUMMARY") break;
}
log("usage-tab-order", stops);
const isOpen = () => page.evaluate(() => document.querySelector("details").open);
const before = await isOpen();
await page.screenshot({ path: `${out}/usage-summary-focus-375.png` });
await page.keyboard.press("Enter");
const afterEnter = await isOpen();
await page.screenshot({ path: `${out}/usage-open-375.png`, fullPage: true });
const openHeight = await page.evaluate(() => document.documentElement.scrollHeight);
await page.keyboard.press("Space");
const afterSpace = await isOpen();
log("disclosure", { before, afterEnter, afterSpace, openHeight });

// Keyboard through Settings' two selects.
await page.goto(base + "/dashboard/settings", { waitUntil: "networkidle" });
const labels = [];
for (let i = 0; i < 40; i++) {
  await page.keyboard.press("Tab");
  const s = await page.evaluate(() => {
    const el = document.activeElement;
    const ring = getComputedStyle(el).outlineStyle !== "none";
    return el.tagName === "SELECT" ? { label: el.closest("label")?.innerText.split("\n")[0].trim(), ring } : null;
  });
  if (s) labels.push(s);
  if (labels.length === 2) break;
}
log("settings-selects", labels);
log("errors", errors);
writeFileSync(`${out}/review.json`, JSON.stringify({ results, stops, disclosure: { before, afterEnter, afterSpace, openHeight }, labels, errors }, null, 1));
await browser.close();
process.exit(0);
