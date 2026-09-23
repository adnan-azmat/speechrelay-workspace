// Throwaway: a docs page's main text as a reader sees it.
import { createRequire } from "node:module";
const require = createRequire("/home3/adnan/repos/SpeechRelay/speechrelay-play/package.json");
const { chromium } = require("@playwright/test");
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
for (const path of process.argv.slice(2)) {
  await p.goto("http://127.0.0.1:3302" + path);
  console.log(`\n===== ${path}\n` + (await p.locator("main").innerText()));
}
await b.close();
