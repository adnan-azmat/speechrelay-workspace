// Throwaway: #167 active transform and the disabled state, rendered. No public
// page has a disabled control, so one is inserted beside the 404's real button,
// taking the real class names from it.
import { createRequire } from "node:module";
const require = createRequire("/home3/adnan/repos/SpeechRelay/speechrelay-play/package.json");
const { chromium } = require("@playwright/test");
const b = await chromium.launch();
for (const [name, url] of [["www", "http://127.0.0.1:3301/no-such-page"], ["control", "http://127.0.0.1:3304/no-such-page"]]) {
  const p = await b.newPage({ viewport: { width: 768, height: 600 } });
  await p.goto(url);
  await p.evaluate(() => document.addEventListener("click", (e) => e.preventDefault(), true));
  const btn = p.locator("main a[class*=button]").first();
  await btn.hover();
  await p.mouse.down();
  await p.waitForTimeout(300);
  const active = await btn.evaluate((e) => getComputedStyle(e).transform);
  await p.mouse.up();
  const d = await p.evaluate(() => {
    const real = document.querySelector("main a[class*=button]");
    const row = real.parentElement;
    for (const [label, primary] of [["Disabled primary", true], ["Disabled secondary", false]]) {
      const x = document.createElement("button");
      x.disabled = true;
      x.textContent = label;
      x.className = primary ? real.className : real.className.replace(/button/, "buttonSecondary");
      row.append(" ", x);
    }
    const x = row.querySelector("button:disabled");
    const cs = getComputedStyle(x);
    return `bg=${cs.backgroundColor} border=${cs.borderTopColor} color=${cs.color} cursor=${cs.cursor} opacity=${cs.opacity}`;
  });
  await p.locator("main").screenshot({ path: `state-${name}-disabled.png` });
  console.log(`${name}: active transform=${active} | disabled ${d}`);
  await p.close();
}
await b.close();
