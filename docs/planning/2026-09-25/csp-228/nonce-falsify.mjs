// Serve a page with its CSP header's nonce replaced: the browser must block
// its inline scripts, which proves the header policy is enforced.
import { createRequire } from "node:module";
const require = createRequire("/home3/adnan/repos/SpeechRelay/speechrelay-play/package.json");
const { chromium } = require("@playwright/test");
const url = process.argv[2];
const b = await chromium.launch();
const p = await b.newPage();
const msgs = [];
p.on("console", (m) => /Content Security Policy/i.test(m.text()) && msgs.push(`${m.type()}: ${m.text().slice(0, 110)}`));
await p.route(url, async (route) => {
  const res = await route.fetch();
  const headers = { ...res.headers() };
  headers["content-security-policy"] = headers["content-security-policy"].replace(/'nonce-[^']+'/, "'nonce-AAAAAAAAAAAAAAAAAAAAAA=='");
  await route.fulfill({ response: res, headers });
});
await p.goto(url, { waitUntil: "networkidle" });
console.log("violations", msgs.length, msgs[0] ?? "");
await b.close();
