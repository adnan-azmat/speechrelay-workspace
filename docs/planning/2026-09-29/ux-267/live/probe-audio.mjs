// Where the player's audio request goes, and whether the page's CSP allows it.
// Prints the redirect's host and content type only, never the signed URL.
import { homedir } from "node:os";
import { createRequire } from "node:module";
const require = createRequire("/home3/adnan/repos/SpeechRelay/speechrelay-play/package.json");
const { chromium, request } = require("@playwright/test");
const APP = "https://app.speechrelay.online";
const id = process.argv[2];
const state = `${homedir()}/.cache/speechrelay-live/exempt-state.json`;
const api = await request.newContext({ storageState: state });
const r = await api.get(`${APP}/api/sessions/${id}/download?format=audio`, { maxRedirects: 0 });
const loc = new URL(r.headers()["location"]);
console.log("redirect", r.status(), loc.host);
const blob = await api.get(loc.toString(), { headers: { Range: "bytes=0-43" } });
console.log("blob", blob.status(), blob.headers()["content-type"], blob.headers()["content-range"], (await blob.body()).subarray(0, 4).toString());
const page = await api.get(`${APP}/dashboard/sessions/${id}`);
const csp = page.headers()["content-security-policy"] ?? "";
console.log("csp media-src:", (csp.match(/media-src[^;]*/) ?? ["(none)"])[0], "| default-src:", (csp.match(/default-src[^;]*/) ?? ["(none)"])[0]);
const browser = await chromium.launch();
const p = await (await browser.newContext({ storageState: state })).newPage();
const msgs = [];
p.on("console", (m) => msgs.push(m.text().replace(/https:\/\/[^ "']*blob\.core\.windows\.net[^ "']*/g, "<blob-url>").slice(0, 300)));
await p.goto(`${APP}/dashboard/sessions/${id}`, { waitUntil: "networkidle" });
await p.locator("audio").evaluate((a) => a.play()).catch((e) => msgs.push("play: " + String(e).slice(0, 120)));
await p.waitForTimeout(3000);
console.log("console", JSON.stringify(msgs));
await browser.close();
