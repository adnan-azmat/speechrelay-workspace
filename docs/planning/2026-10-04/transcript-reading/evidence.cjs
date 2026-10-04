// Fixture browser evidence for #295, #296 and #298 at 375/768/1440 px.
// Needs speechrelay-play built and served on 127.0.0.1:3100 with the e2e
// environment (see its playwright.config.ts). Usage: node evidence.cjs <case>...
// Screenshots go to ./screenshots, measurements to ./results-<case>.json.
const fs = require("fs"), path = require("path");
const root = path.resolve(__dirname, "../../../..");
const play = root + "/speechrelay-play";
const ts = require(play + "/node_modules/typescript");
require.extensions[".ts"] = (mod, file) =>
  mod._compile(ts.transpileModule(fs.readFileSync(file, "utf8"), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, esModuleInterop: true } }).outputText, file);
const { chromium, expect } = require(play + "/node_modules/@playwright/test");
const { openPlayground, startSession, acceptSession } = require(play + "/e2e/fixtures.ts");
const shots = __dirname + "/screenshots";
fs.mkdirSync(shots, { recursive: true });

const drive = (page, event) => page.evaluate((e) => window.__driveSocket(e), event);
const partial = (speaker, revision, stable, appended, open, at) => ({ type: "transcript.partial", speaker, revision, stable_prefix_words: stable, appended, open_word: open, audio_end_s: at });
const region = (page) => page.getByRole("region", { name: "Conversation" });
async function shot(page, name, width) {
  await page.evaluate(async () => { await document.fonts.ready; await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))); });
  await page.screenshot({ path: `${shots}/${name}-${width}.png`, fullPage: true });
}
async function download(page) {
  const event = page.waitForEvent("download");
  await page.getByRole("button", { name: /^Download transcript/ }).click();
  return fs.readFileSync(await (await event).path(), "utf8");
}
const focusState = (page) => page.evaluate(() => {
  const el = document.activeElement;
  return { tag: el.tagName, label: el.getAttribute("aria-label") || el.textContent.trim().slice(0, 40), outline: getComputedStyle(el).outlineStyle + " " + getComputedStyle(el).outlineWidth };
});

const cases = {
  // #295: A commits, B replies, A returns with only an unfinished word, then commits.
  async "open-word"(page, width) {
    await drive(page, partial("speaker_0", 1, 0, "First earlier answer".split(" "), "", 1));
    await drive(page, partial("speaker_1", 1, 0, "Second later reply".split(" "), "", 5));
    await drive(page, partial("speaker_0", 2, 3, [], "CURRENTRETURN", 9));
    const items = region(page).locator(":scope > ol > li");
    await expect(items).toHaveCount(3);
    const open = { turns: await items.allTextContents(), export: await download(page) };
    await shot(page, "open-word-before-commit", width);
    await drive(page, partial("speaker_0", 3, 3, ["CURRENTRETURN"], "next", 10));
    await expect(items.nth(2)).toContainText("CURRENTRETURN");
    // Following at the tail: the region stays scrolled to its end.
    const atEnd = await region(page).evaluate((e) => e.scrollHeight - e.scrollTop - e.clientHeight < 24);
    // Keyboard: Tab until the Conversation region has focus, then read back with the arrow keys.
    const tabs = [];
    for (let i = 0; i < 25; i++) {
      await page.keyboard.press("Tab");
      const f = await focusState(page);
      tabs.push(f.label);
      if (f.label === "Conversation") break;
    }
    const focused = await focusState(page);
    await page.keyboard.press("Home");
    const scrollAfterHome = await region(page).evaluate((e) => e.scrollTop);
    await shot(page, "open-word-after-commit", width);
    return { open, committed: { turns: await items.allTextContents(), export: await download(page) }, atEnd, tabs, focused, scrollAfterHome };
  },
  // #296: 1500 words in alternating turns, pause at the start, add 30 more,
  // read the anchor word's position, then Jump to latest with Enter.
  async "paused-window"(page, width) {
    const send = (from, count) => page.evaluate(({ from, count }) => {
      for (let at = from; at < from + count; at += 10) {
        const index = at / 10;
        window.__driveSocket({ type: "transcript.partial", speaker: `speaker_${index % 2}`, revision: index + 1, stable_prefix_words: Math.floor(index / 2) * 10, appended: Array.from({ length: 10 }, (_, i) => `w${at + i}`), open_word: "", audio_end_s: at });
      }
    }, { from, count });
    const top = (anchor) => region(page).evaluate((element, anchor) => {
      const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
      for (let node = walker.nextNode(); node; node = walker.nextNode()) {
        const at = ` ${node.textContent} `.indexOf(` ${anchor} `);
        if (at < 0) continue;
        const range = document.createRange();
        range.setStart(node, at); range.setEnd(node, at + anchor.length);
        return Math.round(range.getBoundingClientRect().top - element.getBoundingClientRect().top);
      }
      return null;
    }, anchor);
    const firstWord = () => region(page).evaluate((e) => e.querySelector("li p").textContent.split(" ")[0]);
    await send(0, 1500);
    await expect(region(page)).toContainText("w1499");
    await region(page).evaluate((e) => (e.scrollTop = 0));
    const jump = page.getByRole("button", { name: "Jump to latest words" });
    await expect(jump).toBeVisible();
    const before = { first: await firstWord(), w0: await top("w0") };
    await send(1500, 30);
    await page.waitForTimeout(100);
    const after = { first: await firstWord(), w0: await top("w0"), scrollTop: await region(page).evaluate((e) => e.scrollTop), latestShown: (await region(page).innerText()).includes("w1529") };
    await shot(page, "paused-window", width);
    await jump.focus();
    await page.keyboard.press("Enter");
    await expect(region(page)).toContainText("w1529");
    const focused = await focusState(page);
    const atEnd = await region(page).evaluate((e) => e.scrollHeight - e.scrollTop - e.clientHeight < 24);
    await shot(page, "paused-window-jumped", width);
    const text = await download(page);
    return { before, after, jumped: { focused, atEnd, firstShown: await firstWord() }, export: { hasW0: text.split(/\s+/).includes("w0"), hasW1529: text.includes("w1529") } };
  },
  // #298: long compound word, URL and unbroken token in an ordinary turn, an
  // overlap stretch and an unfinished word.
  async "long-words"(page, width) {
    const long = ["Donaudampfschifffahrtsgesellschaftskapitän", "https://example.invalid/a/very-long-continuous-transcript-token-without-natural-line-breaks-1234567890"];
    await drive(page, partial("speaker_0", 1, 0, long, "", 0));
    await drive(page, partial("speaker_1", 1, 0, [long[0]], "", 10));
    await drive(page, partial("speaker_0", 2, 2, [long[1]], "", 10.5));
    await drive(page, partial("speaker_1", 2, 1, ["x".repeat(80)], "", 11));
    await drive(page, partial("speaker_0", 3, 3, [], long[0], 20));
    await expect(region(page).getByText("Speaking at the same time")).toBeVisible();
    const dimensions = await region(page).evaluate((e) => ({ client: e.clientWidth, scroll: e.scrollWidth, page: document.documentElement.scrollWidth, viewport: innerWidth }));
    await region(page).evaluate((e) => (e.scrollTop = 0));
    await shot(page, "long-words", width);
    const text = await download(page);
    return { dimensions, exportKeepsWords: text.includes(long.join(" ")) && text.includes("x".repeat(80)) };
  },
};

(async () => {
  const names = process.argv.slice(2);
  const browser = await chromium.launch({ args: ["--use-fake-ui-for-media-stream", "--use-fake-device-for-media-stream", "--autoplay-policy=no-user-gesture-required"] });
  for (const name of names) {
    const rows = [];
    for (const width of [375, 768, 1440]) {
      const context = await browser.newContext({ baseURL: "http://127.0.0.1:3100", viewport: { width, height: 900 }, reducedMotion: "reduce", acceptDownloads: true });
      const page = await context.newPage();
      const errors = [];
      page.on("pageerror", (e) => errors.push(e.message));
      await openPlayground(page);
      await startSession(page);
      await acceptSession(page);
      rows.push({ case: name, width, ...(await cases[name](page, width)), errors });
      await context.close();
    }
    fs.writeFileSync(`${__dirname}/results-${name}.json`, JSON.stringify(rows, null, 2) + "\n");
    console.log(JSON.stringify(rows, (k, v) => (k === "export" ? v.slice(0, 300) : v), 2));
  }
  // Closing the browser can hang after downloads on this host; the results
  // are already written.
  process.exit(0);
})().catch((e) => { console.error(e); process.exit(1); });
