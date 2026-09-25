// Load pages in Chromium and print every CSP console message per page.
import { createRequire } from "node:module";
const require = createRequire("/home3/adnan/repos/SpeechRelay/speechrelay-play/package.json");
const { chromium } = require("@playwright/test");
const urls = process.argv.slice(2);
const b = await chromium.launch();
for (const url of urls) {
  const p = await b.newPage();
  const msgs = [];
  p.on("console", (m) => /Content Security Policy|Content-Security-Policy/i.test(m.text()) && msgs.push(`${m.type()}: ${m.text().slice(0, 160)}`));
  p.on("pageerror", (e) => msgs.push(`pageerror: ${e.message.slice(0, 160)}`));
  await p.goto(url, { waitUntil: "networkidle" });
  await p.waitForTimeout(1500);
  const hydrated = await p.evaluate(() => Boolean(window.next?.version));
  const meta = await p.evaluate(() => document.querySelectorAll('meta[http-equiv="Content-Security-Policy"]').length);
  console.log(`   hydrated=${hydrated} csp-meta=${meta}`);
  const kinds = {};
  for (const m of msgs) { const k = m.replace(/'sha256-[^']+'/g, "H").replace(/https?:\/\/\S+/g, "U").slice(0, 110); kinds[k] = (kinds[k] ?? 0) + 1; }
  console.log(`${url}: ${msgs.length} CSP messages`);
  for (const [k, n] of Object.entries(kinds)) console.log(`   ${n}x ${k}`);
  await p.close();
}
await b.close();
