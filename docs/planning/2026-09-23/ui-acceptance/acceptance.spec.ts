import { test, expect, type Page } from "@playwright/test";
import { installFakeSocket, stubApi, SIGNED_IN, seedTranscript, startSession, acceptSession } from "./fixtures";

const OUT = process.env.SHOTS!;
const WIDTHS = [375, 768, 1440];

async function evidence(page: Page, name: string, tabs = true) {
  for (const w of WIDTHS) {
    await page.setViewportSize({ width: w, height: 900 });
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    await page.screenshot({ path: `${OUT}/${name}-${w}.png`, fullPage: true });
    console.log(`${name} ${w}px overflow=${overflow}`);
  }
  if (!tabs) return;
  await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());
  const stops: string[] = [];
  for (let i = 0; i < 30; i++) {
    await page.keyboard.press("Tab");
    const s = await page.evaluate(() => {
      const e = document.activeElement as HTMLElement | null;
      if (!e || e === document.body) return null;
      const cs = getComputedStyle(e);
      const r = e.getBoundingClientRect();
      return `${e.tagName} "${(e.getAttribute("aria-label") || e.textContent || "").trim().slice(0, 45)}" size=${Math.round(r.width)}x${Math.round(r.height)} outline=${cs.outlineStyle}/${cs.outlineWidth}`;
    });
    if (!s || stops.includes(s)) break;
    stops.push(s);
  }
  console.log(`${name} tab stops (1440):\n  ` + stops.join("\n  "));
}

async function open(page: Page, account: object, holdStatus = false) {
  await installFakeSocket(page);
  await stubApi(page, {}, [account]);
  if (holdStatus) await page.route("**/api/playground/status", () => {});
  await page.context().grantPermissions(["microphone"], { origin: "http://127.0.0.1:3100" });
  await page.goto("/");
}

test("197 three allowance states", async ({ page }) => {
  for (const [name, secs] of [["197-unused", 1800], ["197-part", 420], ["197-spent", 0]] as const) {
    await open(page, { ...SIGNED_IN, remaining_seconds: secs });
    await page.waitForTimeout(300);
    const start = await page.getByRole("button", { name: "Start microphone" }).count();
    console.log(`${name}: start buttons=${start} text=`, JSON.stringify((await page.locator("main").innerText()).slice(0, 600)));
    await evidence(page, name, name === "197-spent");
  }
  await open(page, { signed_in: false });
  await page.waitForTimeout(300);
  console.log("signed-out mentions minutes:", /minute/i.test(await page.locator("main").innerText()));
});

test("174 checking state", async ({ page }) => {
  await open(page, SIGNED_IN, true);
  await page.getByRole("button", { name: "Start microphone" }).click();
  await expect(page.getByText(/Checking that you are signed in/)).toBeVisible();
  console.log("174 start disabled:", await page.getByRole("button", { name: "Start microphone" }).isDisabled());
  await evidence(page, "174-checking");
});

test("176 streaming exports, no speech, close code", async ({ page }) => {
  await open(page, SIGNED_IN);
  await seedTranscript(page);
  await expect(page.getByRole("button", { name: /so far/ }).first()).toBeVisible();
  await evidence(page, "176-streaming-exports");

  await open(page, SIGNED_IN);
  await startSession(page);
  await acceptSession(page);
  await page.getByRole("button", { name: "Finish session" }).click();
  await page.evaluate(() => window.__driveSocket({ type: "session.completed" }));
  await expect(page.getByText("No speech was transcribed")).toBeVisible();
  await evidence(page, "176-no-speech");

  await open(page, SIGNED_IN);
  await startSession(page);
  await acceptSession(page);
  await page.evaluate(() => window.__closeSocketAt(0, 1011));
  await expect(page.getByText(/Code 1011/)).toBeVisible();
  await evidence(page, "176-close-1011");
});

test("188 strip, details, frozen length", async ({ page }) => {
  await page.clock.install();
  await open(page, SIGNED_IN);
  await seedTranscript(page);
  await page.clock.fastForward(65_000);
  await expect(page.getByText("01:05", { exact: true })).toBeVisible();
  await evidence(page, "188-strip");
  await page.getByText("Session details").focus();
  await page.keyboard.press("Enter");
  await evidence(page, "188-details-open", false);
  await page.getByRole("button", { name: "Finish session" }).click();
  await page.evaluate(() => window.__driveSocket({ type: "session.completed" }));
  await expect(page.getByText(/01:05/)).toBeVisible();
  await evidence(page, "188-finished");
});

test("188 reduced motion", async ({ browser }) => {
  const ctx = await browser.newContext({ reducedMotion: "reduce" });
  const page = await ctx.newPage();
  await open(page, SIGNED_IN);
  await seedTranscript(page);
  const anims = await page.evaluate(() => document.getAnimations().filter(a => a.playState === "running").length);
  console.log("188 reduced-motion running animations:", anims);
  await ctx.close();
});
