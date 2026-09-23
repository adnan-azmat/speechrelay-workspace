// Throwaway #192: docs code-block copy result tone on the local build.
import { createRequire } from "node:module";
const require = createRequire("/home3/adnan/repos/SpeechRelay/speechrelay-play/package.json");
const { chromium } = require("@playwright/test");
const b = await chromium.launch();
const c = await b.newContext({ viewport: { width: 375, height: 900 } });
await c.grantPermissions(["clipboard-read", "clipboard-write"], { origin: "http://127.0.0.1:3302" });
const p = await c.newPage();
await p.goto("http://127.0.0.1:3302/streaming");
await p.getByRole("button", { name: /copy/i }).first().click();
const r = await p.locator("[data-tone]").first();
await r.waitFor();
console.log(await r.evaluate((e) => `${e.dataset.tone} "${e.textContent}" ${getComputedStyle(e).color} success=${getComputedStyle(document.documentElement).getPropertyValue("--color-success")}`));
await r.scrollIntoViewIfNeeded();
await p.screenshot({ path: "docs-copied-375.png" });
await b.close();
