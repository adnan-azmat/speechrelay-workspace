// #309: where the English-only statement sits relative to the action a
// visitor takes. Local production builds only: www on :3240, play (e2e build
// with test origins) on :3100 with play's e2e fake socket and stubbed account
// API. Fixture evidence: no worker, token or real sign-in.
const fs = require("fs"), path = require("path");
const root = path.resolve(__dirname, "../../../..");
const play = root + "/speechrelay-play";
const ts = require(play + "/node_modules/typescript");
require.extensions[".ts"] = (mod, file) =>
  mod._compile(ts.transpileModule(fs.readFileSync(file, "utf8"), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, esModuleInterop: true } }).outputText, file);
const { chromium } = require(play + "/node_modules/@playwright/test");
const { installFakeSocket, stubApi, SIGNED_IN, SIGNED_OUT } = require(play + "/e2e/fixtures.ts");
const out = process.env.OUT ?? "/tmp/claude-1079/english-309";
fs.mkdirSync(out, { recursive: true });

const targets = [
  ["www-home", "http://127.0.0.1:3240/", "English speech only.", "Try the free playground"],
  ["www-pricing", "http://127.0.0.1:3240/pricing", "English speech only.", "Try the free playground"],
  ["play-signed-out", "http://127.0.0.1:3100/", "Speech is transcribed in English only.", null, SIGNED_OUT],
  ["play-signed-in", "http://127.0.0.1:3100/", "Speech is transcribed in English only.", null, SIGNED_IN],
];
(async () => {
  const browser = await chromium.launch();
  const rows = [];
  for (const [name, url, note, actionSelector, account] of targets)
    for (const width of [375, 768, 1440]) {
      const context = await browser.newContext({ viewport: { width, height: 900 }, reducedMotion: "reduce" });
      const page = await context.newPage();
      const errors = [];
      page.on("pageerror", (e) => errors.push(e.message));
      if (account) {
        await installFakeSocket(page);
        await stubApi(page, undefined, [account]);
      }
      await page.goto(url, { waitUntil: "networkidle" });
      await page.evaluate(() => document.fonts.ready);
      const action = actionSelector
        ? page.getByRole("link", { name: actionSelector }).first()
        : page.getByRole(account === SIGNED_IN ? "button" : "link", {
            name: account === SIGNED_IN ? "Start microphone" : /sign in/i,
          }).first();
      await action.waitFor();
      const noteBox = await page.getByText(note, { exact: false }).first().boundingBox();
      const actionBox = await action.boundingBox();
      await page.screenshot({ path: `${out}/${name}-${width}.png` });
      // Tab from the top until the action has focus; record its focus style.
      let tabs = 0, focusStyle = null;
      for (; tabs < 40; tabs++) {
        await page.keyboard.press("Tab");
        if (await action.evaluate((e) => e === document.activeElement)) {
          focusStyle = await action.evaluate((e) => { const s = getComputedStyle(e); return `${s.outlineStyle} ${s.outlineWidth}`; });
          break;
        }
      }
      rows.push({ name, width, noteTop: Math.round(noteBox.y), actionTop: Math.round(actionBox.y), actionLabel: (await action.innerText()).trim(), noteBeforeAction: noteBox.y < actionBox.y, tabsToAction: tabs + 1, focusStyle, overflow: await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), errors });
      await context.close();
    }
  fs.writeFileSync(path.join(__dirname, "results.json"), JSON.stringify(rows, null, 1) + "\n");
  for (const r of rows) console.log(JSON.stringify(r));
  await browser.close();
  process.exit(0);
})();
