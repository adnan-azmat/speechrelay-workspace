// Throwaway #192 evidence: play's state tokens on a fixture session. Run from
// speechrelay-play/e2e/ with SHOTS set, then delete. Fixture evidence only.
import { test, expect, type Page } from "@playwright/test";
import { installFakeSocket, stubApi, SIGNED_IN, seedTranscript } from "./fixtures";

const OUT = process.env.SHOTS!;

async function shots(page: Page, name: string) {
  for (const w of [375, 768, 1440]) {
    await page.setViewportSize({ width: w, height: 900 });
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    await page.screenshot({ path: `${OUT}/${name}-${w}.png`, fullPage: true });
    console.log(`${name} ${w}px overflow=${overflow}`);
  }
}

test("192 success note after copy", async ({ page, context }) => {
  await context.grantPermissions(["microphone", "clipboard-read", "clipboard-write"], { origin: "http://127.0.0.1:3100" });
  await installFakeSocket(page);
  await stubApi(page, {}, [SIGNED_IN]);
  await page.goto("/");
  await seedTranscript(page);
  await page.getByRole("button", { name: "Copy transcript" }).click();
  const note = page.getByText(/copied/i).first();
  await expect(note).toBeVisible();
  const colours = await page.evaluate(() => {
    const root = getComputedStyle(document.documentElement);
    const el = [...document.querySelectorAll("*")].find((e) => /copied/i.test(e.textContent ?? "") && e.children.length === 0)!;
    return { mode: document.documentElement.dataset.mode, text: el.textContent, colour: getComputedStyle(el).color, success: root.getPropertyValue("--color-success").trim() };
  });
  console.log("note", JSON.stringify(colours));
  await shots(page, "play-copied");
});
