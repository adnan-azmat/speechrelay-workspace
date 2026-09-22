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
      for (const [site, url, count] of [
        ["www", "https://www.speechrelay.online/", 3],
        ["play", "https://play.speechrelay.online/", 2],
      ]) {
        const c = await b.newContext({ viewport: { width, height: 1000 } });
        await c.route("**/*", (r) =>
          ["GET", "HEAD"].includes(r.request().method())
            ? r.continue()
            : r.abort(),
        );
        const p = await c.newPage();
        const response = await p.goto(url);
        expect(response.status()).toBe(200);
        const fig = p.locator("figure[data-playback]");
        await expect(
          fig.getByText("Speech to text", { exact: true }),
        ).toBeVisible();
        await expect(fig.locator("[data-turn]")).toHaveCount(3);
        await fig.scrollIntoViewIfNeeded();
        await expect(fig).toHaveAttribute("data-playback", "running");
        await fig.getByRole("button", { name: "Pause example" }).click();
        await expect(fig).toHaveAttribute("data-playback", "paused");
        expect(
          new Set(
            await fig
              .locator("[data-speaker]")
              .evaluateAll((es) => es.map((e) => e.dataset.speaker)),
          ).size,
        ).toBe(count);
        await fig.getByRole("button", { name: "Resume example" }).click();
        await expect(fig).toHaveAttribute("data-playback", "complete", {
          timeout: 20000,
        });
        expect(
          await p.evaluate(
            () => document.documentElement.scrollWidth > innerWidth,
          ),
        ).toBe(false);
        await p.screenshot({
          path: path.join(__dirname, `public-${site}-${width}.png`),
        });
        rows.push({
          site,
          width,
          status: 200,
          pauseResumeComplete: true,
          speakers: count,
          noOverflow: true,
        });
        await c.close();
      }
    const p = await b.newPage();
    expect(
      (await p.goto("https://docs.speechrelay.online/quickstart")).status(),
    ).toBe(200);
    await p.emulateMedia({ media: "print" });
    const blocks = await p
      .locator("pre")
      .evaluateAll((es) =>
        es.map((e) => ({
          wrap: getComputedStyle(e).whiteSpace,
          visible: e.getBoundingClientRect().height > 0,
          noClip: e.scrollWidth <= e.clientWidth + 1,
        })),
      );
    expect(blocks.length).toBe(4);
    expect(
      blocks.every((e) => e.wrap === "pre-wrap" && e.visible && e.noClip),
    ).toBe(true);
    rows.push({ site: "docs", printBlocks: blocks });
    fs.writeFileSync(
      path.join(__dirname, "public-final.json"),
      JSON.stringify(rows, null, 2),
    );
    console.log(
      "PASS: published replay controls and completion at three widths on both sites; published printable docs",
    );
  } finally {
    await b.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
