// #267 rendered review of the stored-session pages on a local control build
// over the seeded Postgres in seed-pg.mjs. Fixture evidence: it proves
// rendering, keyboard behaviour and the delete flow's states, not production.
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
const overflow = () => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
const shot = (name, full = true) => page.screenshot({ path: `${out}/${name}.png`, fullPage: full });
const focused = () => page.evaluate(() => {
  const el = document.activeElement;
  const style = el ? getComputedStyle(el) : null;
  return el ? { tag: el.tagName, text: (el.textContent || el.getAttribute("aria-label") || "").trim().slice(0, 50), outline: style.outlineStyle + " " + style.outlineWidth } : null;
});
const widths = [375, 768, 1440];

for (const width of widths) {
  await page.setViewportSize({ width, height: 900 });
  await page.goto(`${base}/dashboard/sessions`, { waitUntil: "networkidle" });
  log("history", { width, overflow_px: await overflow(), rows: await page.locator("li[class*=sessionRow]").count() });
  await shot(`history-${width}`, false);
  for (const id of ["review-long", "review-empty", "review-nothing"]) {
    await page.goto(`${base}/dashboard/sessions/${id}`, { waitUntil: "networkidle" });
    const turns = await page.locator("li[class*=turn]").count();
    const text = await page.locator("main").innerText();
    log("detail", { id, width, overflow_px: await overflow(), turns, wire_names: /speaker_\d/.test(text), lead: (await page.locator("p[class*=regionLead]").innerText()).slice(0, 120) });
    await shot(`detail-${id}-${width}`, id !== "review-long");
    if (id === "review-long") {
      // Measure the transcript: serif body, one colour rule per speaker.
      const measure = await page.evaluate(() => {
        const turns = [...document.querySelectorAll("li[class*=turn]")];
        const first = turns[0];
        return {
          font: getComputedStyle(first.querySelector("p")).fontFamily.split(",")[0],
          rules: [...new Set(turns.map((t) => getComputedStyle(t).borderLeftColor))].length,
          scrolls: (() => { const c = document.querySelector("[aria-label=Conversation]"); return c.scrollHeight > c.clientHeight; })(),
        };
      });
      log("transcript-measure", { width, ...measure });
      await page.locator("section[aria-labelledby=session-transcript-heading]").screenshot({ path: `${out}/detail-transcript-${width}.png` });
    }
  }
}

// Keyboard: tab through the session page in order, then delete with the keyboard.
await page.setViewportSize({ width: 1440, height: 900 });
await page.goto(`${base}/dashboard/sessions/review-short`, { waitUntil: "networkidle" });
await page.locator("main").focus().catch(() => {});
const order = [];
await page.keyboard.press("Tab");
for (let i = 0; i < 30; i++) {
  const f = await focused();
  if (f) order.push(`${f.tag}:${f.text}`);
  if (f?.text === "Delete session") break;
  await page.keyboard.press("Tab");
}
log("tab-order", order);
log("delete-button-focus", await focused());
await page.keyboard.press("Enter");
log("after-first-press", { focus: await focused(), prompt: await page.getByText("This cannot be undone").count() });
await shot("delete-confirm-1440", false);
await page.keyboard.press("Escape");
log("after-escape", { focus: await focused(), prompt: await page.getByText("This cannot be undone").count() });

// The outcome nobody can confirm: the response is lost.
await page.route("**/api/sessions/review-short", (route) => route.request().method() === "DELETE" ? route.abort("connectionreset") : route.continue());
await page.keyboard.press("Enter");
await page.keyboard.press("Enter");
// main: Next's route announcer is also role=alert.
const alert = page.locator("main [role=alert]");
await alert.waitFor();
log("uncertain", { alert: await alert.innerText(), focus: await focused(), stillShown: await page.locator("li[class*=turn]").count() });
await shot("delete-uncertain-1440", false);
await page.unroute("**/api/sessions/review-short");

// A real delete on the local database, from the session page.
await page.getByRole("button", { name: "Delete session" }).click();
await page.getByRole("button", { name: "Delete permanently" }).click();
await page.getByRole("heading", { name: "Session deleted" }).waitFor();
log("deleted", { focus: await focused(), h1: await page.locator("h1").innerText() });
for (const width of widths) {
  await page.setViewportSize({ width, height: 900 });
  await shot(`deleted-${width}`, false);
}
await page.goto(`${base}/dashboard/sessions/review-short`, { waitUntil: "networkidle" });
log("deleted-session-url", { title: await page.title(), h1: await page.locator("h1").first().innerText() });

// Delete from the list: the row goes, focus lands on the list heading.
await page.setViewportSize({ width: 375, height: 900 });
await page.goto(`${base}/dashboard/sessions`, { waitUntil: "networkidle" });
const before = await page.locator("li[class*=sessionRow]").count();
await page.getByRole("button", { name: "Delete session" }).nth(1).click();
await shot("history-confirm-375", false);
await page.getByRole("button", { name: "Delete permanently" }).click();
await page.getByText("Session deleted.").waitFor();
log("list-delete", { before, after: await page.locator("li[class*=sessionRow]").count(), focus: await focused() });

// The text download names speakers as the page does.
const download = await page.request.get(`${base}/api/sessions/review-long/download`);
log("text-download", { status: download.status(), head: (await download.text()).split("\n").slice(0, 4) });
log("page-errors", errors);
await browser.close();
