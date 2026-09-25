// Serve a page with its policy's hashes corrupted: the browser must block
// its inline scripts, which proves the meta policy is enforced.
import { createRequire } from "node:module";
const require = createRequire("/home3/adnan/repos/SpeechRelay/speechrelay-play/package.json");
const { chromium } = require("@playwright/test");
const url = process.argv[2];
const b = await chromium.launch();
const p = await b.newPage();
const msgs = [];
p.on("console", (m) => /Content Security Policy/i.test(m.text()) && msgs.push(`${m.type()}: ${m.text().slice(0, 120)}`));
await p.route(url, async (route) => {
  const res = await route.fetch();
  const body = (await res.text()).replace(/'sha256-(.)/g, (_, c) => `'sha256-${c === "A" ? "B" : "A"}`);
  await route.fulfill({ response: res, body });
});
await p.goto(url, { waitUntil: "networkidle" });
await p.waitForTimeout(1500);
console.log("hydrated", await p.evaluate(() => Boolean(window.next?.version)), "violations", msgs.length);
console.log(msgs[0] ?? "");
await b.close();
