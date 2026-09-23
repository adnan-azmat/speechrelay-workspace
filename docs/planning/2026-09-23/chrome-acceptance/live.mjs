// Throwaway: the deployed sites with the fleet up (2026-09-23 bounded live pass).
// Signed out only; the signed-in run is the owner's.
import { createRequire } from "node:module";
const require = createRequire("/home3/adnan/repos/SpeechRelay/speechrelay-play/package.json");
const { chromium } = require("@playwright/test");
const PAGES = [["play", "https://play.speechrelay.online/"], ["www", "https://www.speechrelay.online/"], ["docs", "https://docs.speechrelay.online/quickstart"], ["app", "https://app.speechrelay.online/signin"]];
const b = await chromium.launch();
for (const w of [375, 768, 1440]) {
  const p = await b.newPage({ viewport: { width: w, height: 900 } });
  const errors = [];
  p.on("console", (m) => m.type() === "error" && errors.push(m.text().slice(0, 120)));
  p.on("response", (r) => r.status() >= 400 && errors.push(`${r.status()} ${r.url().slice(0, 100)}`));
  for (const [name, url] of PAGES) {
    await p.goto(url, { waitUntil: "networkidle" });
    await p.waitForTimeout(2000);
    const s = await p.evaluate(() => ({
      overflow: document.documentElement.scrollWidth - innerWidth,
      account: document.querySelector("header nav[aria-label=Account]")?.textContent.trim(),
      status: [...document.querySelectorAll("main [role=status], main [aria-live]")].map((e) => e.textContent.trim().slice(0, 90)).filter(Boolean).join(" | "),
      gate: document.querySelector("main [aria-label='Sign in'], main section[aria-labelledby]")?.textContent.trim().slice(0, 90),
      start: !!document.querySelector("main button") && [...document.querySelectorAll("main button")].map((b) => b.textContent.trim() || b.getAttribute("aria-label")).join(","),
    }));
    await p.screenshot({ path: `live/${name}-${w}.png`, fullPage: true });
    console.log(`${name} ${w}: overflow=${s.overflow} account="${s.account}" status="${s.status}" buttons=${s.start}${name === "play" ? ` gate="${s.gate}"` : ""}`);
  }
  if (errors.length) console.log(`  errors@${w}: ${[...new Set(errors)].join(" ; ")}`);
  await p.close();
}
await b.close();
