// #323: walk the signed-in journey on production, read-only, no fleet.
//   node audit.mjs <out>
// Uses the saved test-login states (live-checks `login --as exempt|limited`).
// For every page: screenshots at 375/768/1440, horizontal overflow, console
// errors, headings, and the keyboard focus order with whether a ring shows.
// Nothing is changed on production: no Delete, no setting saved.
import { writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { createRequire } from "node:module";
const require = createRequire("/home3/adnan/repos/SpeechRelay/speechrelay-play/package.json");
const { chromium } = require("@playwright/test");

const out = process.argv[2] ?? ".";
const stateDir = process.env.LIVE_STATE_DIR ?? `${homedir()}/.cache/speechrelay-live`;
const WWW = "https://www.speechrelay.online";
const APP = "https://app.speechrelay.online";
const PLAY = "https://play.speechrelay.online";
const report = [];
const log = (k, v) => { console.log(new Date().toISOString(), k, JSON.stringify(v)); report.push({ k, v }); };

const browser = await chromium.launch();

async function inspect(page, name, { tabs = 40 } = {}) {
  const errors = [];
  const facts = { name, url: page.url().replace(/[0-9a-f]{32}/g, "<id>") };
  for (const [w, h] of [[1440, 900], [768, 1024], [375, 812]]) {
    await page.setViewportSize({ width: w, height: h });
    await page.waitForTimeout(400);
    facts[`overflow${w}`] = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    await page.screenshot({ path: `${out}/${name}-${w}.png`, fullPage: true });
  }
  await page.setViewportSize({ width: 1440, height: 900 });
  Object.assign(facts, await page.evaluate(() => ({
    title: document.title,
    h: [...document.querySelectorAll("h1,h2,h3")].map((e) => `${e.tagName} ${e.textContent.trim().slice(0, 70)}`),
    mains: document.querySelectorAll("main").length,
    text: document.querySelector("main")?.innerText.replace(/\n{2,}/g, "\n").slice(0, 2500),
  })));
  // Focus order from the top of the page.
  await page.evaluate(() => { document.activeElement?.blur(); window.scrollTo(0, 0); });
  await page.mouse.click(1, 1);
  const order = [];
  for (let i = 0; i < tabs; i++) {
    await page.keyboard.press("Tab");
    const f = await page.evaluate(() => {
      const e = document.activeElement;
      if (!e || e === document.body) return null;
      const s = getComputedStyle(e);
      const r = e.getBoundingClientRect();
      return { tag: e.tagName, name: (e.getAttribute("aria-label") || e.innerText || e.value || "").trim().replace(/\s+/g, " ").slice(0, 50),
        ring: s.outlineStyle !== "none" && parseFloat(s.outlineWidth) > 0, visible: r.width > 0 && r.height > 0 };
    });
    if (!f) break;
    const key = `${f.tag}:${f.name}`;
    if (order.length && order[0].key === key) break;
    order.push({ key, ring: f.ring, visible: f.visible });
  }
  facts.focus = order.map((o) => `${o.key}${o.ring ? "" : " [NO RING]"}${o.visible ? "" : " [HIDDEN]"}`);
  facts.errors = errors;
  log("page", facts);
  return facts;
}

async function context(kind) {
  const ctx = await browser.newContext(kind ? { storageState: `${stateDir}/${kind}-state.json`, viewport: { width: 1440, height: 900 } } : { viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  page.on("console", (m) => m.type() === "error" && log("console-error", { at: page.url().replace(/[0-9a-f]{32}/g, "<id>"), text: m.text().slice(0, 200) }));
  page.on("pageerror", (e) => log("page-error", { at: page.url(), text: String(e).slice(0, 200) }));
  return { ctx, page };
}

async function menu(page, name) {
  await page.setViewportSize({ width: 375, height: 812 });
  const button = page.getByRole("button", { name: "Menu" }).first();
  if (!(await button.count())) return log("menu", { name, present: false });
  await button.focus();
  await page.keyboard.press("Enter");
  await page.waitForTimeout(300);
  await page.screenshot({ path: `${out}/${name}-menu-375.png`, fullPage: false });
  const expanded = await button.getAttribute("aria-expanded");
  await page.keyboard.press("Escape");
  const back = await page.evaluate(() => document.activeElement?.textContent?.trim());
  log("menu", { name, expanded, focusAfterEscape: back, expandedAfter: await button.getAttribute("aria-expanded") });
  await page.setViewportSize({ width: 1440, height: 900 });
}

const go = async (page, url) => { const r = await page.goto(url, { waitUntil: "networkidle" }); await page.waitForTimeout(800); return r.status(); };

// 1. Signed out: www home, play, the sign-in page.
{
  const { ctx, page } = await context(null);
  await go(page, WWW);
  await inspect(page, "01-www-home");
  await menu(page, "01-www-home");
  await go(page, PLAY);
  await inspect(page, "02-play-signed-out");
  const signin = page.getByRole("link", { name: /Sign in/ }).first();
  log("play-signin-link", { href: await signin.getAttribute("href") });
  await signin.click();
  await page.waitForLoadState("networkidle");
  await inspect(page, "03-control-signin");
  for (const [n, u] of [["04-www-404", `${WWW}/no-such-page`], ["04-play-404", `${PLAY}/no-such-page`], ["04-app-404", `${APP}/no-such-page`]]) {
    log("status", { n, status: await go(page, u) });
    await inspect(page, n, { tabs: 15 });
  }
  await ctx.close();
}

// 2-3. Exempt user: play signed in, then the dashboard.
let recordingId;
{
  const { ctx, page } = await context("exempt");
  await go(page, PLAY);
  await inspect(page, "05-play-signed-in");
  await menu(page, "05-play-signed-in");
  await go(page, `${APP}/dashboard`);
  await inspect(page, "06-overview");
  await menu(page, "06-overview");
  await go(page, `${APP}/dashboard/sessions`);
  await inspect(page, "07-recordings");
  recordingId = (await page.locator("[id^=recording-]").first().getAttribute("id"))?.replace("recording-", "");
  log("recordings", { rows: await page.locator("[id^=recording-]").count(), olderButton: await page.getByRole("button", { name: /Load older/ }).count() });
  if (recordingId) {
    await go(page, `${APP}/dashboard/sessions/${recordingId}`);
    await inspect(page, "08-recording", { tabs: 60 });
    // Delete must ask first: open the question, read it, cancel.
    const del = page.getByRole("button", { name: /^Delete/ }).first();
    if (await del.count()) {
      await del.focus();
      await page.keyboard.press("Enter");
      await page.waitForTimeout(500);
      await page.screenshot({ path: `${out}/08-recording-delete-ask-1440.png`, fullPage: true });
      log("delete-ask", { text: (await page.locator("main").innerText()).match(/.{0,120}(delete|Delete).{0,160}/g)?.slice(0, 4), focused: await page.evaluate(() => document.activeElement?.textContent?.trim()) });
      const cancel = page.getByRole("button", { name: /Cancel|Keep/ }).first();
      if (await cancel.count()) { await cancel.click(); log("delete-cancelled", { focused: await page.evaluate(() => document.activeElement?.textContent?.trim()) }); }
    }
  }
  await go(page, `${APP}/dashboard/usage`);
  await inspect(page, "09-usage");
  await go(page, `${APP}/dashboard/settings`);
  await inspect(page, "10-settings");
  await ctx.close();
}

// 3. Limited user: allowance on play and the overview.
{
  const { ctx, page } = await context("limited");
  await go(page, PLAY);
  await inspect(page, "11-play-limited", { tabs: 20 });
  await go(page, `${APP}/dashboard`);
  await inspect(page, "12-overview-limited");
  await go(page, `${APP}/dashboard/sessions`);
  await inspect(page, "13-recordings-limited", { tabs: 25 });
  await ctx.close();
}

writeFileSync(`${out}/audit.json`, JSON.stringify(report, null, 1));
await browser.close();
process.exit(0);
