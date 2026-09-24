// Throwaway: #235 evidence. A www worktree at a08a0c5 whose layout (uncommitted)
// renders AccountSignedIn with a no-op server action, served by `next start`.
// Usage: node signout.mjs <out-dir>
import { createRequire } from "node:module";
const require = createRequire("/home3/adnan/repos/SpeechRelay/speechrelay-play/package.json");
const { chromium } = require("@playwright/test");
const out = process.argv[2];
const b = await chromium.launch();
for (const mode of ["paper", "ink"]) {
  for (const w of [375, 768, 1440]) {
    const p = await b.newPage({ viewport: { width: w, height: 700 } });
    await p.goto("http://127.0.0.1:3335/");
    await p.evaluate((m) => document.documentElement.setAttribute("data-mode", m), mode);
    const menu = p.locator("button[aria-controls=site-menu]");
    if (await menu.isVisible()) await menu.click();
    const look = await p.evaluate(() => {
      const s = (el) => { const c = getComputedStyle(el); return `${c.color} ${c.fontSize} ${c.fontFamily.split(",")[0]} deco=${c.textDecorationLine} bg=${c.backgroundColor} border=${c.borderTopWidth}`; };
      const dash = [...document.querySelectorAll("header a")].find((a) => a.textContent.trim() === "Dashboard");
      const btn = [...document.querySelectorAll("header button")].find((a) => a.textContent.trim() === "Sign out");
      return { dash: s(dash), btn: s(btn), sameBaseline: Math.abs(dash.getBoundingClientRect().bottom - btn.getBoundingClientRect().bottom) < 2, method: btn.form.method };
    });
    // Keyboard: Tab until the Sign out button is focused.
    let focused = "";
    for (let i = 0; i < 20 && focused !== "Sign out"; i++) {
      await p.keyboard.press("Tab");
      focused = await p.evaluate(() => document.activeElement?.textContent?.trim());
    }
    const ring = await p.evaluate(() => getComputedStyle(document.activeElement).outlineStyle + " " + getComputedStyle(document.activeElement).outlineWidth);
    await p.screenshot({ path: `${out}/${mode}-${w}.png`, clip: { x: 0, y: 0, width: w, height: w < 1000 ? 700 : 160 } });
    console.log(mode, w, JSON.stringify(look), "focus:", focused, ring);
    p.on("pageerror", (e) => console.log("pageerror", e.message));
    await p.close();
  }
}
const f = await b.newPage({ viewport: { width: 1440, height: 400 }, forcedColors: "active" });
await f.emulateMedia({ forcedColors: "active" });
await f.goto("http://127.0.0.1:3335/");
await f.screenshot({ path: `${out}/forced-colors-1440.png`, clip: { x: 0, y: 0, width: 1440, height: 160 } });
await b.close();
