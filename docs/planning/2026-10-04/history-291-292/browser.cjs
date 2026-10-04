// Drives fixture.cjs's page with a fake clock; keyboard only. Writes
// screenshots/ and results.json. Usage: node browser.cjs http://127.0.0.1:PORT
const { chromium } = require("../../../../speechrelay-play/node_modules/@playwright/test");
const fs = require("node:fs");
const base = process.argv[2];
const shots = __dirname + "/screenshots";
fs.mkdirSync(shots, { recursive: true });
const focused = (page) =>
  page.evaluate(() => {
    const el = document.activeElement;
    const style = getComputedStyle(el);
    return { tag: el.tagName, text: el.textContent.trim().slice(0, 40), outline: style.outlineStyle + " " + style.outlineWidth };
  });
const status = (page) => page.locator('[role="status"]').first().innerText();
const rows = (page) => page.getByRole("button", { name: "Delete session" }).count();
const alerts = (page) => page.locator('[role="alert"]').allInnerTexts();
async function tabTo(page, label) {
  for (let i = 0; i < 60; i++) {
    await page.keyboard.press("Tab");
    if ((await focused(page)).text === label) return;
  }
  throw new Error("could not reach " + label);
}
(async () => {
  const browser = await chromium.launch();
  const results = [];
  for (const width of [375, 768, 1440]) {
    const context = await browser.newContext({ viewport: { width, height: 900 }, reducedMotion: "reduce" });
    const open = async (scenario) => {
      const page = await context.newPage();
      const errors = [];
      page.on("pageerror", (e) => errors.push(e.message));
      page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
      await page.clock.install();
      await page.goto(`${base}/?scenario=${scenario}`);
      await page.locator("h2").waitFor();
      return { page, errors };
    };
    const shot = (page, name) => page.screenshot({ path: `${shots}/${name}-${width}.png`, fullPage: true });
    const r = { width };

    // #291: a first load that never answers.
    {
      const { page, errors } = await open("hang");
      r.hangBefore = await status(page);
      await shot(page, "1-loading");
      await page.clock.fastForward(20_000);
      await page.getByText("Unable to load session history.").waitFor();
      r.hangAfter = { status: await status(page), alerts: await alerts(page) };
      await tabTo(page, "Check again");
      r.checkAgainFocus = await focused(page);
      await shot(page, "2-load-failed");
      await page.keyboard.press("Enter");
      r.checking = { status: await status(page), focus: await focused(page) };
      r.hangErrors = errors;
      await page.close();
    }
    // #291: a delete whose response never comes, then a failed and a retried older page.
    {
      const { page, errors } = await open("rows");
      await page.getByText("Load older sessions").waitFor();
      await tabTo(page, "Delete session");
      await page.keyboard.press("Enter");
      r.confirmFocus = await focused(page);
      await page.keyboard.press("Enter");
      r.deleting = await focused(page);
      await shot(page, "3-deleting");
      await page.clock.fastForward(20_000);
      await page.locator('[role="alert"]').first().waitFor();
      r.deleteUncertain = { alerts: await alerts(page), focus: await focused(page) };
      await shot(page, "4-delete-unconfirmed");
      await tabTo(page, "Load older sessions");
      await page.keyboard.press("Enter");
      await page.getByText("Could not refresh session history").waitFor();
      r.moreFailed = { alerts: await alerts(page), focus: await focused(page) };
      await shot(page, "5-older-failed");
      await page.keyboard.press("Enter");
      await page.waitForFunction(() => !document.body.innerText.includes("Could not refresh"));
      r.moreRetried = { alerts: await alerts(page), rows: await rows(page) };
      r.calls = await page.evaluate(() => window.fixture.calls);
      r.scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth);
      r.rowsErrors = errors;
      await page.close();
    }
    // #292: a check that answers after a confirmed deletion.
    {
      const { page, errors } = await open("race");
      await tabTo(page, "Check again");
      await page.keyboard.press("Enter");
      await tabTo(page, "Delete session");
      await page.keyboard.press("Enter");
      await page.keyboard.press("Enter");
      await page.getByText("Session deleted.").waitFor();
      r.afterDelete = { rows: await rows(page), focus: await focused(page) };
      await page.evaluate(() => window.fixture.release());
      await page.getByText("Session history checked.").waitFor();
      r.afterLateRead = { rows: await rows(page), status: await status(page) };
      await shot(page, "6-deleted-after-late-read");
      r.raceErrors = errors;
      await page.close();
    }
    results.push(r);
    await context.close();
  }
  fs.writeFileSync(__dirname + "/results.json", JSON.stringify(results, null, 1) + "\n");
  await browser.close();
})();
