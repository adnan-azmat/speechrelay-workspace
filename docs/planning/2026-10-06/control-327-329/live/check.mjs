// #327-#329 on production, read-only: the exempt and limited test users'
// Overview, Recordings, Usage and Settings, and the signed-out sign-in page.
//   node check.mjs <out>     (after live.mjs login --as exempt and --as limited)
// Screenshots at 375/768/1440, overflow, wording checks, the Usage fold from
// the keyboard and Settings' two selects. Nothing is saved or deleted.
import { writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { createRequire } from "node:module";
const require = createRequire("/home3/adnan/repos/SpeechRelay/speechrelay-play/package.json");
const { chromium } = require("@playwright/test");

const out = process.argv[2] ?? ".";
const stateDir = `${homedir()}/.cache/speechrelay-live`;
const APP = "https://app.speechrelay.online";
const report = [];
const log = (k, v) => { console.log(k, JSON.stringify(v)); report.push({ k, v }); };
const browser = await chromium.launch();

async function check(kind) {
  const ctx = await browser.newContext(kind ? { storageState: `${stateDir}/${kind}-state.json` } : {});
  const page = await ctx.newPage();
  const errors = [];
  page.on("console", (m) => m.type() === "error" && errors.push(m.text().slice(0, 160)));
  const pages = kind
    ? [["overview", "/dashboard"], ["recordings", "/dashboard/sessions"], ["usage", "/dashboard/usage"], ["settings", "/dashboard/settings"]]
    : [["signin", "/signin"]];
  for (const [name, path] of pages) {
    const facts = { kind: kind ?? "signed-out", name };
    for (const width of [375, 768, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(APP + path, { waitUntil: "networkidle" });
      const f = await page.evaluate(() => {
        const text = document.querySelector("main")?.innerText ?? "";
        return {
          overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
          height: document.documentElement.scrollHeight,
          text,
        };
      });
      facts[`overflow${width}`] = f.overflow;
      facts[`height${width}`] = f.height;
      if (width === 1440) {
        facts.wire = f.text.match(/speakers_\d|surface_\w+|store_content|mode_mt|\basr\b/g) ?? [];
        facts.history_or_retention = f.text.match(/[^.\n]*(histor|retention)[^.\n]*/gi) ?? [];
        facts.lines = f.text.split("\n").filter((l) => /recording|kept|Playground|API project|Project|ended|consumed|Allows|Overview/.test(l)).slice(0, 25);
        writeFileSync(`${out}/${kind ?? "signed-out"}-${name}.txt`, f.text);
      }
      await page.screenshot({ path: `${out}/${kind ?? "signed-out"}-${name}-${width}.png`, fullPage: true });
    }
    if (name === "overview") facts.projects = await page.locator('[aria-labelledby="scope-project"] a').allInnerTexts();
    if (name === "settings") facts.selects = await page.locator("label:has(select)").evaluateAll((ls) => ls.map((l) => l.innerText.split("\n")[0].trim()));
    if (name === "usage" && (await page.locator("details summary").count())) {
      await page.setViewportSize({ width: 375, height: 900 });
      await page.locator("details summary").focus();
      const ring = await page.evaluate(() => getComputedStyle(document.activeElement).outlineStyle !== "none");
      await page.screenshot({ path: `${out}/${kind}-usage-summary-focus-375.png` });
      await page.keyboard.press("Enter");
      const opened = await page.evaluate(() => document.querySelector("details").open);
      await page.keyboard.press("Space");
      const closed = !(await page.evaluate(() => document.querySelector("details").open));
      facts.fold = { summary: await page.locator("details summary").innerText(), ring, opened, closed };
    }
    log("page", facts);
  }
  log("console-errors", { kind: kind ?? "signed-out", errors });
  await ctx.close();
}
for (const kind of ["exempt", "limited", null]) await check(kind);
writeFileSync(`${out}/check.json`, JSON.stringify(report, null, 1));
await browser.close();
process.exit(0);
