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
  const results = [];
  try {
    for (const width of [375, 768, 1440])
      for (const mode of ["paper", "ink"]) {
        const page = await browser.newPage({
          viewport: { width, height: 1000 },
        });
        const errors = [];
        page.on("pageerror", (e) => errors.push(e.message));
        await page.goto("http://127.0.0.1:3250/");
        await page.evaluate(() => document.fonts.ready);
        await page.evaluate(
          (mode) => (document.documentElement.dataset.mode = mode),
          mode,
        );
        const figure = page.locator("figure[data-playback]");
        await figure.scrollIntoViewIfNeeded();
        await expect(figure).toHaveAttribute("data-playback", "running");
        const bounds = await figure.boundingBox();
        await page.waitForTimeout(5800);
        await figure.getByRole("button", { name: "Pause example" }).focus();
        await page.keyboard.press("Enter");
        await expect(figure).toHaveAttribute("data-playback", "paused");
        await page.evaluate(
          () =>
            new Promise((r) =>
              requestAnimationFrame(() => requestAnimationFrame(r)),
            ),
        );
        const overlap = await figure
          .locator('[data-turn="lunch"], [data-turn="time"]')
          .evaluateAll((es) =>
            es.map((e) => ({
              speaker: e.dataset.speaker,
              words: [...e.querySelectorAll("p span")].map(
                (w) => getComputedStyle(w).opacity,
              ),
              signal: getComputedStyle(e.querySelector("[aria-hidden]"))
                .opacity,
            })),
          );
        assert.equal(overlap.length, 2);
        assert(
          overlap.every(
            (t) => Number(t.signal) > 0.5 && t.words.some((w) => Number(w) > 0),
          ),
        );
        assert.deepEqual(overlap[0].words, overlap[1].words);
        const before = await figure
          .locator("p span")
          .evaluateAll((es) => es.map((e) => getComputedStyle(e).opacity));
        await page.waitForTimeout(300);
        const after = await figure
          .locator("p span")
          .evaluateAll((es) => es.map((e) => getComputedStyle(e).opacity));
        assert.deepEqual(after, before);
        await page.screenshot({
          path: path.join(__dirname, `demo-${mode}-${width}-overlap.png`),
          fullPage: true,
        });
        assert.equal(
          await page.evaluate(
            () => document.documentElement.scrollWidth > innerWidth,
          ),
          false,
        );
        await page.keyboard.press("Enter");
        await expect(figure).toHaveAttribute("data-playback", "running");
        await expect(figure).toHaveAttribute("data-playback", "complete", {
          timeout: 16000,
        });
        assert.deepEqual(await figure.boundingBox(), bounds);
        await page.screenshot({
          path: path.join(__dirname, `demo-${mode}-${width}-complete.png`),
          fullPage: true,
        });
        const button = figure.getByRole("button", { name: "Replay example" });
        await button.focus();
        await page.keyboard.press("Enter");
        await expect(figure).toHaveAttribute("data-playback", "running");
        await expect(
          figure.getByRole("button", { name: "Pause example" }),
        ).toBeFocused();
        await page.keyboard.press("Shift+Tab");
        await page.keyboard.press("Tab");
        await expect(
          figure.getByRole("button", { name: "Pause example" }),
        ).toBeFocused();
        assert.equal(
          await figure
            .getByRole("button", { name: "Pause example" })
            .evaluate((e) => getComputedStyle(e).outlineStyle),
          "solid",
        );
        await page.emulateMedia({ media: "print" });
        assert.equal(
          await figure
            .locator("p span")
            .evaluateAll((es) =>
              es.every((e) => getComputedStyle(e).opacity === "1"),
            ),
          true,
        );
        assert.equal(errors.length, 0);
        results.push({
          width,
          mode,
          overlap,
          paused: true,
          completed: true,
          stableBounds: true,
          replayFocus: true,
          printFull: true,
          errors,
        });
        await page.close();
      }
    for (const js of [false, true]) {
      const page = await browser.newPage({
        viewport: { width: 375, height: 1000 },
        javaScriptEnabled: js,
        reducedMotion: "reduce",
      });
      await page.goto("http://127.0.0.1:3250/");
      const f = page.locator("figure[data-playback]");
      await f.scrollIntoViewIfNeeded();
      await expect(f).toHaveAttribute("data-playback", "static");
      assert.equal(
        await f
          .locator("p span")
          .evaluateAll((es) =>
            es.every((e) => getComputedStyle(e).opacity === "1"),
          ),
        true,
      );
      await page.screenshot({
        path: path.join(
          __dirname,
          `demo-static-${js ? "reduced" : "nojs"}.png`,
        ),
        fullPage: true,
      });
      results.push({ js, staticFull: true });
      await page.close();
    }
    fs.writeFileSync(
      path.join(__dirname, "demo-browser.json"),
      JSON.stringify(results, null, 2) + "\n",
    );
    console.log("PASS demo browser checks");
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
