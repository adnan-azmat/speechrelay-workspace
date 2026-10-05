// With sound on, sample the replay every 100 ms on www and play: the audio's
// currentTime and which turns are marked speaking, to compare with the cues.
import { createRequire } from "node:module";
const require = createRequire("/home3/adnan/repos/SpeechRelay/speechrelay-play/package.json");
const { chromium } = require("@playwright/test");
const browser = await chromium.launch({ args: ["--autoplay-policy=no-user-gesture-required"] });
const result = {};
for (const origin of ["https://www.speechrelay.online", "https://play.speechrelay.online"]) {
  const page = await browser.newPage();
  await page.goto(origin, { waitUntil: "networkidle" });
  await page.getByRole("button", { name: "Turn sound on" }).click();
  const samples = [];
  for (let i = 0; i < 70; i++) {
    samples.push(await page.evaluate(() => {
      const a = document.querySelector("audio");
      const speaking = [...document.querySelectorAll("[data-turn][data-speaking='true']")].map((e) => e.getAttribute("data-speaker"));
      return `${a.currentTime.toFixed(2)}${a.muted ? "m" : ""}:${speaking.join("+") || "-"}`;
    }));
    await page.waitForTimeout(100);
  }
  result[origin] = samples;
  await page.close();
}
console.log(JSON.stringify(result, null, 0));
await browser.close();
process.exit(0);
