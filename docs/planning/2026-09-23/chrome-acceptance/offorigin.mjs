// Throwaway: #166 falsification — any request to an origin other than the page's own.
import { createRequire } from "node:module";
const require = createRequire("/home3/adnan/repos/SpeechRelay/speechrelay-play/package.json");
const { chromium } = require("@playwright/test");
const b = await chromium.launch();
for (const url of ["http://127.0.0.1:3301/", "http://127.0.0.1:3301/pricing", "http://127.0.0.1:3302/streaming", "http://127.0.0.1:3303/", "http://127.0.0.1:3304/signin"]) {
  const p = await b.newPage();
  const off = [];
  p.on("request", (r) => { if (new URL(r.url()).origin !== new URL(url).origin) off.push(r.url()); });
  await p.goto(url, { waitUntil: "networkidle" });
  console.log(`${url}: off-origin requests=${off.length} ${off.join(" ")}`);
  await p.close();
}
await b.close();
