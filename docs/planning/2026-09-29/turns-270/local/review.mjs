// #270 rendered review of the session page on a local control build over the
// seeded Postgres in seed-pg.mjs. Fixture evidence: rendering, keyboard and
// the text download, not production.
//
//   node review.mjs <base-url> <out-dir>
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
page.on("console", (m) => m.type() === "error" && !/audio|Failed to load resource/.test(m.text()) && errors.push(m.text()));

for (const id of ["turns-new", "turns-old-heat4", "turns-old-dicon"]) {
  for (const width of [375, 768, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto(`${base}/dashboard/sessions/${id}`, { waitUntil: "networkidle" });
    const facts = await page.evaluate(() => {
      const region = document.querySelector("[aria-label=Conversation]");
      const lanes = [...document.querySelectorAll("[aria-label=Conversation] li > ul")].map((ul) => {
        const items = [...ul.children].map((li) => li.getBoundingClientRect());
        return { lanes: items.length, sideBySide: items.length > 1 && Math.abs(items[0].top - items[1].top) < 2 };
      });
      return {
        overflow_px: document.documentElement.scrollWidth - document.documentElement.clientWidth,
        blocks: region ? region.querySelector("ol").children.length : 0,
        overlaps: lanes,
        times: [...document.querySelectorAll("[aria-label=Conversation] h3")].map((h) => h.textContent.trim()).slice(0, 8),
        wire_names: /speaker_\d/.test(document.body.innerText),
      };
    });
    log("detail", { id, width, ...facts });
    await page.screenshot({ path: `${out}/${id}-${width}.png`, fullPage: true });
    await page.locator("section[aria-labelledby=session-transcript-heading]").screenshot({ path: `${out}/${id}-transcript-${width}.png` });
  }
}

// Keyboard: tab from the top of the page through the transcript region.
await page.setViewportSize({ width: 1440, height: 900 });
await page.goto(`${base}/dashboard/sessions/turns-new`, { waitUntil: "networkidle" });
const order = [];
for (let i = 0; i < 14; i++) {
  await page.keyboard.press("Tab");
  order.push(
    await page.evaluate(() => {
      const el = document.activeElement;
      const style = getComputedStyle(el);
      return `${el.tagName}:${(el.getAttribute("aria-label") || el.textContent || "").trim().slice(0, 30)}|${style.outlineStyle} ${style.outlineWidth}`;
    }),
  );
}
log("tab-order", order);
// The conversation region scrolls with the keyboard once focused.
await page.locator("[aria-label=Conversation]").focus();
const before = await page.locator("[aria-label=Conversation]").evaluate((el) => el.scrollTop);
await page.keyboard.press("PageDown");
const after = await page.locator("[aria-label=Conversation]").evaluate((el) => el.scrollTop);
log("region-keyboard-scroll", { before, after, scrollable: await page.locator("[aria-label=Conversation]").evaluate((el) => el.scrollHeight > el.clientHeight) });
await page.screenshot({ path: `${out}/focus-conversation-1440.png` });

// The text download of the same session.
const response = await context.request.get(`${base}/api/sessions/turns-new/download`);
log("download", { status: response.status(), text: (await response.text()).slice(0, 600) });
log("errors", errors);
await browser.close();
