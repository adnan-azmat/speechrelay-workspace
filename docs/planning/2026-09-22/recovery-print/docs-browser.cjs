const path = require("node:path"),
  fs = require("node:fs"),
  assert = require("node:assert/strict");
const { chromium, expect } = require(
  path.resolve(
    __dirname,
    "../../../../speechrelay-play/node_modules/@playwright/test",
  ),
);
(async () => {
  const browser = await chromium.launch();
  const rows = [];
  try {
    for (const width of [375, 768, 1440]) {
      const page = await browser.newPage({ viewport: { width, height: 950 } });
      await page.goto("http://127.0.0.1:3252/quickstart");
      await page.evaluate(() => document.fonts.ready);
      const disclosure = page.locator("article details");
      await expect(disclosure).not.toHaveAttribute("open", "");
      const original = await page.locator("article pre code").allTextContents();
      const summary = disclosure.locator("summary");
      await summary.focus();
      await page.keyboard.press("Enter");
      await expect(disclosure).toHaveAttribute("open", "");
      await page.screenshot({
        path: path.join(__dirname, `docs-screen-${width}.png`),
        fullPage: true,
      });
      await page.keyboard.press("Enter");
      await expect(disclosure).not.toHaveAttribute("open", "");
      await page.evaluate(() => {
        window.copied = [];
        Object.defineProperty(navigator, "clipboard", {
          configurable: true,
          value: { writeText: async (s) => window.copied.push(s) },
        });
      });
      await page
        .getByRole("button", { name: "Copy", exact: true })
        .first()
        .click();
      assert.equal(await page.evaluate(() => window.copied[0]), original[0]);
      await page.emulateMedia({ media: "print" });
      const blocks = await page
        .locator("article pre")
        .evaluateAll((es) =>
          es.map((e) => ({
            width: e.clientWidth,
            scroll: e.scrollWidth,
            height: e.clientHeight,
            whiteSpace: getComputedStyle(e).whiteSpace,
            visible: e.checkVisibility(),
          })),
        );
      assert(
        blocks.every(
          (b) => b.visible && b.height > 0 && b.scroll <= b.width + 1,
        ),
      );
      assert.equal(
        await page.evaluate(
          () => document.documentElement.scrollWidth > innerWidth,
        ),
        false,
      );
      assert.deepEqual(
        await page.locator("article pre code").allTextContents(),
        original,
      );
      assert.equal(
        await page
          .locator("article button")
          .evaluateAll((es) => es.every((e) => !e.checkVisibility())),
        true,
      );
      await page.screenshot({
        path: path.join(__dirname, `docs-print-${width}.png`),
        fullPage: true,
      });
      if (width === 1440) {
        await page.pdf({
          path: path.join(__dirname, "quickstart.pdf"),
          format: "A4",
          printBackground: true,
        });
        fs.writeFileSync(
          path.join(__dirname, "quickstart-source.json"),
          JSON.stringify(original, null, 2) + "\n",
        );
      }
      await page.emulateMedia({ media: "screen" });
      await expect(disclosure).not.toHaveAttribute("open", "");
      await expect(disclosure.locator("pre")).not.toBeVisible();
      assert.deepEqual(
        await page.locator("article pre code").allTextContents(),
        original,
      );
      rows.push({
        width,
        blocks,
        keyboardDisclosure: true,
        copyExact: true,
        restoredClosed: true,
        sourceUnchanged: true,
      });
      await page.close();
    }
    const page = await browser.newPage({
      javaScriptEnabled: false,
      viewport: { width: 375, height: 950 },
    });
    await page.goto("http://127.0.0.1:3252/quickstart");
    await page.emulateMedia({ media: "print" });
    await expect(page.locator("article details pre")).toBeVisible();
    await page.screenshot({
      path: path.join(__dirname, "docs-print-nojs.png"),
      fullPage: true,
    });
    rows.push({ noJsHelperVisible: true });
    await page.close();
    fs.writeFileSync(
      path.join(__dirname, "docs-browser.json"),
      JSON.stringify(rows, null, 2) + "\n",
    );
    console.log(
      "PASS docs print/full helper/source and screen keyboard/copy checks",
    );
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
