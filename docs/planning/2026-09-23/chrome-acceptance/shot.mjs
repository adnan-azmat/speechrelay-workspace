// Throwaway: full-page screenshots. Usage: node shot.mjs <out-prefix> <url> [widths...]
import { createRequire } from "node:module";
const require = createRequire("/home3/adnan/repos/SpeechRelay/speechrelay-play/package.json");
const { chromium } = require("@playwright/test");
const [, , prefix, url, ...ws] = process.argv;
const b = await chromium.launch();
for (const w of ws.length ? ws.map(Number) : [375, 768, 1440]) {
  const p = await b.newPage({ viewport: { width: w, height: 900 } });
  await p.goto(url);
  await p.screenshot({ path: `${prefix}-${w}.png`, fullPage: true });
  await p.close();
}
await b.close();
