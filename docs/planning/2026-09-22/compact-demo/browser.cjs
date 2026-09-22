const path = require("node:path"),
  fs = require("node:fs");
const { chromium, expect } = require(
  path.resolve(
    __dirname,
    "../../../../speechrelay-play/node_modules/@playwright/test",
  ),
);
(async () => {
  const b = await chromium.launch();
  const rows = [];
  try {
    for (const width of [375, 768, 1440])
      for (const mode of ["paper", "ink"]) {
        const p = await b.newPage({ viewport: { width, height: 1000 } });
        const errors = [];
        p.on("pageerror", (e) => errors.push(e.message));
        await p.goto("http://127.0.0.1:3250");
        await p.evaluate(
          (mode) => (document.documentElement.dataset.mode = mode),
          mode,
        );
        const fig = p.locator("figure[data-playback]");
        await fig.scrollIntoViewIfNeeded();
        await expect(fig).toHaveAttribute("data-playback", "running");
        const before = await fig.boundingBox();
        await p.waitForTimeout(3500);
        const button = fig.getByRole("button", { name: "Pause example" });
        await button.focus();
        await p.keyboard.press("Enter");
        await expect(fig).toHaveAttribute("data-playback", "paused");
        await p.evaluate(
          () =>
            new Promise((r) =>
              requestAnimationFrame(() => requestAnimationFrame(r)),
            ),
        );
        const opacity = () =>
          fig
            .locator("[data-turn=cafe] p span, [data-turn=river] p span")
            .evaluateAll((es) => es.map((e) => getComputedStyle(e).opacity));
        const frozen = await opacity();
        await p.waitForTimeout(250);
        expect(await opacity()).toEqual(frozen);
        expect(Number(frozen[0])).toBeGreaterThan(0);
        expect(Number(frozen[2])).toBeGreaterThan(0);
        await p.screenshot({
          path: path.join(__dirname, `${mode}-${width}-overlap.png`),
        });
        await p.keyboard.press("Enter");
        await expect(fig).toHaveAttribute("data-playback", "complete", {
          timeout: 7000,
        });
        expect(await fig.boundingBox()).toEqual(before);
        await p.screenshot({
          path: path.join(__dirname, `${mode}-${width}-complete.png`),
        });
        await p.keyboard.press("Enter");
        await expect(fig).toHaveAttribute("data-playback", "running");
        await expect(
          fig.getByRole("button", { name: "Pause example" }),
        ).toBeFocused();
        expect(
          await fig
            .getByRole("button")
            .evaluate((e) => getComputedStyle(e).outlineStyle),
        ).toBe("solid");
        await p.emulateMedia({ reducedMotion: "reduce" });
        await expect(fig).toHaveAttribute("data-playback", "static");
        expect(
          await fig
            .locator("p span")
            .evaluateAll((es) =>
              es.every(
                (e) =>
                  getComputedStyle(e).opacity === "1" &&
                  getComputedStyle(e).animationName === "none",
              ),
            ),
        ).toBe(true);
        await p.emulateMedia({ reducedMotion: "no-preference" });
        await expect(fig).toHaveAttribute("data-playback", "running");
        expect(
          await p.evaluate(
            () => document.documentElement.scrollWidth <= innerWidth,
          ),
        ).toBe(true);
        expect(errors).toEqual([]);
        rows.push({
          width,
          mode,
          height: before.height,
          stable: true,
          overlap: true,
          keyboard: true,
          reducedMotion: true,
          noErrors: true,
        });
        await p.close();
      }
    const p = await b.newPage({
      javaScriptEnabled: false,
      viewport: { width: 375, height: 950 },
    });
    await p.goto("http://127.0.0.1:3250");
    await expect(p.locator("[data-turn]")).toHaveCount(3);
    expect(
      await p
        .locator("[data-turn] p span")
        .evaluateAll((es) =>
          es.every((e) => getComputedStyle(e).opacity === "1"),
        ),
    ).toBe(true);
    await p.emulateMedia({ media: "print" });
    expect(
      await p
        .locator("[data-turn] p")
        .evaluateAll((es) =>
          es.every((e) => e.getBoundingClientRect().height > 0),
        ),
    ).toBe(true);
    fs.writeFileSync(
      path.join(__dirname, "browser.json"),
      JSON.stringify(rows, null, 2),
    );
    console.log(
      "PASS: six viewport/mode combinations; simultaneous words, stable bounds, keyboard pause/resume/replay, reduced motion switches, no-JS and print",
    );
  } finally {
    await b.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
