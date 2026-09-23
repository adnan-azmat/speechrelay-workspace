// Throwaway: #167 interaction-state matrix on local production builds.
// For each control variant: computed style at rest, hover, active (mouse held),
// keyboard focus, and disabled where the page has one; then the transition
// duration with prefers-reduced-motion on and off. Usage: node states.mjs <out-dir>
import { createRequire } from "node:module";
const require = createRequire("/home3/adnan/repos/SpeechRelay/speechrelay-play/package.json");
const { chromium } = require("@playwright/test");
const out = process.argv[2];

// [variant, page, selector]
const VARIANTS = [
  ["www primary .button", "http://127.0.0.1:3301/no-such-page", "main a[class*=button]"],
  ["www header nav link", "http://127.0.0.1:3301/", "header nav[aria-label=Site] a[href$='/pricing']"],
  ["www account link", "http://127.0.0.1:3301/", "header nav[aria-label=Account] a"],
  ["www prose link", "http://127.0.0.1:3301/pricing", "main p a:not([class])"],
  ["www menu button (375)", "http://127.0.0.1:3301/", "button[aria-controls=site-menu]"],
  ["docs copy button", "http://127.0.0.1:3302/streaming", "main button"],
  ["play replay control", "http://127.0.0.1:3303/", "main button"],
  ["control secondary .buttonSecondary", "http://127.0.0.1:3304/signin", "main a[class*=buttonSecondary]"],
  ["control 404 primary .button", "http://127.0.0.1:3304/no-such-page", "main a[class*=button]"],
];

const pick = (el) => {
  const cs = getComputedStyle(el);
  return `bg=${cs.backgroundColor} border=${cs.borderTopColor} color=${cs.color} deco=${cs.textDecorationLine} outline=${cs.outlineStyle}/${cs.outlineWidth}/${cs.outlineColor} shadow=${cs.boxShadow === "none" ? "none" : "set"}`;
};

const b = await chromium.launch();
for (const motion of ["no-preference", "reduce"]) {
  const ctx = await b.newContext({ reducedMotion: motion });
  for (const [name, url, sel] of VARIANTS) {
    const p = await ctx.newPage();
    await p.setViewportSize({ width: name.includes("(375)") ? 375 : 1440, height: 900 });
    await p.goto(url);
    // Holding the mouse on a link is a click; keep the page so every state is
    // measured on the element under test, and nothing leaves localhost.
    await p.evaluate(() => document.addEventListener("click", (e) => e.preventDefault(), true));
    await p.waitForTimeout(1500);
    const el = p.locator(sel).first();
    if (!(await el.count())) {
      console.log(`${motion} ${name}: NOT FOUND (${sel})`);
      await p.close();
      continue;
    }
    const dur = await el.evaluate((e) => getComputedStyle(e).transitionDuration);
    if (motion === "reduce") {
      const running = await p.evaluate(() => document.getAnimations().filter((a) => a.playState === "running").length);
      console.log(`reduce ${name}: transition-duration=${dur} running-animations=${running}`);
      await p.close();
      continue;
    }
    const rest = await el.evaluate(pick);
    await el.hover();
    await p.waitForTimeout(300);
    const hover = await el.evaluate(pick);
    await p.mouse.down();
    await p.waitForTimeout(300);
    const active = await el.evaluate(pick);
    await p.mouse.up();
    await p.mouse.move(0, 0);
    // Keyboard focus: focus the element through Tab order so :focus-visible applies.
    await el.evaluate((e) => e.blur());
    await p.keyboard.press("Tab");
    let focus = "not reached by Tab";
    for (let i = 0; i < 80; i++) {
      if (await el.evaluate((e) => e === document.activeElement)) {
        await p.waitForTimeout(300);
        focus = await el.evaluate(pick);
        break;
      }
      await p.keyboard.press("Tab");
    }
    if (name.startsWith("www primary") || name.startsWith("control secondary")) {
      await el.hover();
      await p.waitForTimeout(300);
      await el.screenshot({ path: `${out}/state-${name.split(" ")[0]}-${name.includes("secondary") ? "secondary" : "primary"}-hover.png` });
    }
    const disabled = await p.evaluate(() => {
      const d = document.querySelector("button:disabled, [aria-disabled=true]");
      if (!d) return null;
      const cs = getComputedStyle(d);
      return `${d.textContent.trim().slice(0, 20)}: bg=${cs.backgroundColor} border=${cs.borderTopColor} color=${cs.color} cursor=${cs.cursor}`;
    });
    console.log(`${name}  (transition ${dur})\n  rest   ${rest}\n  hover  ${hover}\n  active ${active}\n  focus  ${focus}${disabled ? `\n  disabled on page: ${disabled}` : ""}`);
    await p.close();
  }
  await ctx.close();
}
await b.close();
