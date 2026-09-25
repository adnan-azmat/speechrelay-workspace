// From the live waitlist page, send a GET (never a POST, so no row is written)
// to the waitlist endpoint and report whether CSP refused the connection.
import { createRequire } from "node:module";
const require = createRequire("/home3/adnan/repos/SpeechRelay/speechrelay-play/package.json");
const { chromium } = require("@playwright/test");
const b = await chromium.launch();
const p = await b.newPage();
const msgs = [];
p.on("console", (m) => /Content Security Policy/i.test(m.text()) && msgs.push(m.text().slice(0, 140)));
await p.goto(`https://www.speechrelay.online/waitlist?v=${Date.now()}`, { waitUntil: "networkidle" });
const policy = await p.evaluate(() => document.querySelector('meta[http-equiv="Content-Security-Policy"]')?.content.match(/connect-src[^;]*/)?.[0]);
const result = await p.evaluate(async () => {
  try { const r = await fetch("https://app.speechrelay.online/api/waitlist"); return `status ${r.status}`; }
  catch (e) { return `threw ${e.message}`; }
});
console.log({ policy, result, csp: msgs });
await b.close();
