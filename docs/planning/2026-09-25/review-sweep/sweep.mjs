// Session 12 review sweep: production checks for #173, #177, #143 and #193,
// signed in as the exempt test user where a page needs an account.
import { homedir } from "node:os";
import { createRequire } from "node:module";
const require = createRequire("/home3/adnan/repos/SpeechRelay/speechrelay-play/package.json");
const { chromium } = require("@playwright/test");
const out = process.argv[2];
const b = await chromium.launch();
const signed = await b.newContext({ storageState: `${homedir()}/.cache/speechrelay-live/exempt-state.json` });
const anon = await b.newContext();
const log = (k, v) => console.log(k, JSON.stringify(v));
const overflow = (p) => p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);

// #193: theme-color and color-scheme on every origin; forced colours keep edges and focus.
for (const url of ["https://www.speechrelay.online/", "https://docs.speechrelay.online/", "https://play.speechrelay.online/", "https://app.speechrelay.online/signin"]) {
  const p = await anon.newPage();
  await p.goto(url, { waitUntil: "networkidle" });
  log("193 " + url, await p.evaluate(() => ({
    themeColor: document.querySelector('meta[name="theme-color"]')?.content,
    bg: getComputedStyle(document.body).backgroundColor,
    colorScheme: getComputedStyle(document.documentElement).colorScheme,
  })));
  await p.emulateMedia({ forcedColors: "active" });
  await p.keyboard.press("Tab");
  log("193 forced " + url, await p.evaluate(() => { const e = document.activeElement; const s = getComputedStyle(e); return { focused: e.tagName, outline: `${s.outlineStyle} ${s.outlineWidth}` }; }));
  await p.close();
}

// #177: Privacy and Terms reachable by keyboard from the signed-in dashboard footer at 375.
{
  const p = await signed.newPage(); await p.setViewportSize({ width: 375, height: 800 });
  await p.goto("https://app.speechrelay.online/dashboard", { waitUntil: "networkidle" });
  const found = [];
  for (let i = 0; i < 60; i++) {
    await p.keyboard.press("Tab");
    const a = await p.evaluate(() => { const e = document.activeElement; return e?.tagName === "A" ? `${e.textContent.trim()} -> ${e.href}` : null; });
    if (a && /Privacy|Terms/.test(a)) found.push(a);
  }
  log("177 dashboard footer by Tab at 375", [...new Set(found)]);
  log("177 overflow", await overflow(p));
  await p.screenshot({ path: `${out}/dashboard-375.png`, fullPage: true });
  await p.close();
}

// context.newPage() takes no viewport; each page sets its own size.
// #173: key inventory at 375 (settings or dashboard page that hosts it).
for (const path of ["/dashboard", "/dashboard/settings"]) {
  const p = await signed.newPage(); await p.setViewportSize({ width: 375, height: 800 });
  await p.goto(`https://app.speechrelay.online${path}`, { waitUntil: "networkidle" });
  log("173 " + path, { overflow: await overflow(p), keysText: (await p.locator("main").innerText()).match(/[^\n]*[Kk]ey[^\n]*/g)?.slice(0, 6) });
  await p.screenshot({ path: `${out}/keys${path.replaceAll("/", "-")}-375.png`, fullPage: true });
  await p.close();
}

// #143: docs code blocks take focus only when they overflow and scroll with arrows; session rows keep focus visible at 375.
{
  const p = await anon.newPage(); await p.setViewportSize({ width: 1280, height: 900 });
  await p.goto("https://docs.speechrelay.online/streaming", { waitUntil: "networkidle" });
  log("143 docs", await p.evaluate(() => {
    const pres = [...document.querySelectorAll("pre")];
    return pres.map((e) => ({ overflow: e.scrollWidth > e.clientWidth, tabindex: e.getAttribute("tabindex"), role: e.getAttribute("role"), name: e.getAttribute("aria-label") })).filter((x) => x.overflow || x.tabindex);
  }));
  const pre = p.locator('pre[tabindex="0"]').first();
  if (await pre.count()) {
    await pre.focus(); await p.keyboard.press("ArrowRight"); await p.keyboard.press("ArrowRight"); await p.waitForTimeout(800);
    log("143 arrow scroll", await pre.evaluate((e) => e.scrollLeft));
  }
  await p.close();
  const s = await signed.newPage(); await s.setViewportSize({ width: 375, height: 800 });
  await s.goto("https://app.speechrelay.online/dashboard/sessions", { waitUntil: "networkidle" });
  const offscreen = [];
  for (let i = 0; i < 40; i++) {
    await s.keyboard.press("Tab");
    const r = await s.evaluate(() => { const e = document.activeElement; const b = e.getBoundingClientRect(); return { t: e.textContent.trim().slice(0, 30), left: b.left, right: b.right }; });
    if (r.left < 0 || r.right > 375) offscreen.push(r);
  }
  log("143 sessions 375", { overflow: await overflow(s), offscreenFocus: offscreen });
  await s.screenshot({ path: `${out}/sessions-375.png`, fullPage: true });
  await s.close();
}
await b.close();
