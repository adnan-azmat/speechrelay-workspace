// #270: a session stored before #268 (finals only) still renders on production.
import { homedir } from "node:os";
import { createRequire } from "node:module";
const require = createRequire("/home3/adnan/repos/SpeechRelay/speechrelay-play/package.json");
const { chromium } = require("@playwright/test");
const [id, out] = process.argv.slice(2);
const state = `${homedir()}/.cache/speechrelay-live/exempt-state.json`;
const browser = await chromium.launch();
const page = await (await browser.newContext({ storageState: state })).newPage();
await page.setViewportSize({ width: 1440, height: 900 });
const response = await page.goto(`https://app.speechrelay.online/dashboard/sessions/${id}`, { waitUntil: "networkidle" });
console.log(JSON.stringify(await page.evaluate((status) => ({
  status,
  blocks: document.querySelector("[aria-label=Conversation] ol")?.children.length ?? 0,
  lanes: document.querySelectorAll("[aria-label=Conversation] ol > li > ul").length,
  headings: [...document.querySelectorAll("[aria-label=Conversation] h3")].map((h) => h.textContent.trim()),
}), response.status())));
await page.locator("section[aria-labelledby=session-transcript-heading]").screenshot({ path: `${out}/old-session-transcript-1440.png` });
await browser.close();
