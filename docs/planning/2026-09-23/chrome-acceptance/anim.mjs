// Throwaway: what is still animating under prefers-reduced-motion (#167).
import { createRequire } from "node:module";
const require = createRequire("/home3/adnan/repos/SpeechRelay/speechrelay-play/package.json");
const { chromium } = require("@playwright/test");
const b = await chromium.launch();
for (const motion of ["reduce", "no-preference"]) {
  const ctx = await b.newContext({ reducedMotion: motion });
  for (const url of ["http://127.0.0.1:3301/", "http://127.0.0.1:3303/", "http://127.0.0.1:3302/", "http://127.0.0.1:3304/signin"]) {
    const p = await ctx.newPage();
    await p.goto(url);
    await p.waitForTimeout(1500);
    const a = await p.evaluate(() => document.getAnimations().map((x) => {
      const t = x.effect?.getTiming?.() ?? {};
      return `${x.constructor.name}:${x.animationName ?? x.transitionProperty ?? ""} on ${x.effect?.target?.className?.toString().slice(0, 30)} state=${x.playState} dur=${t.duration} iter=${t.iterations}`;
    }));
    console.log(`${motion} ${url}: ${a.length}\n  ${a.join("\n  ")}`);
    await p.close();
  }
  await ctx.close();
}
await b.close();
