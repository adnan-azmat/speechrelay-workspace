// Signed in as the exempt test user (saved storage state), load the dashboard
// pages and report CSP console messages and hydration; also screenshot the
// signed-out sign-in page.
import { homedir } from "node:os";
import { createRequire } from "node:module";
const require = createRequire("/home3/adnan/repos/SpeechRelay/speechrelay-play/package.json");
const { chromium } = require("@playwright/test");
const out = process.argv[2];
const b = await chromium.launch();
const ctx = await b.newContext({ storageState: `${homedir()}/.cache/speechrelay-live/exempt-state.json` });
for (const path of ["/dashboard", "/dashboard/sessions", "/dashboard/usage", "/dashboard/settings"]) {
  const p = await ctx.newPage();
  const msgs = [];
  p.on("console", (m) => /Content Security Policy/i.test(m.text()) && msgs.push(m.text().slice(0, 120)));
  const res = await p.goto(`https://app.speechrelay.online${path}`, { waitUntil: "networkidle" });
  const hydrated = await p.evaluate(() => Boolean(window.next?.version));
  console.log(path, res.status(), p.url().replace("https://app.speechrelay.online", ""), `hydrated=${hydrated}`, `csp=${msgs.length}`, msgs[0] ?? "");
  await p.close();
}
const anon = await b.newContext();
for (const w of [375, 1440]) {
  const p = await anon.newPage({ viewport: { width: w, height: 900 } });
  await p.goto("https://app.speechrelay.online/signin", { waitUntil: "networkidle" });
  await p.screenshot({ path: `${out}/signin-prod-${w}.png` });
  await p.close();
}
await b.close();
