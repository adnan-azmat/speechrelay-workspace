// Throwaway #231 evidence; not committed. Copied to the workspace evidence folder.
import { expect, test } from "@playwright/test";
import { installFakeSocket, SIGNED_IN, SIGNED_OUT, stubApi } from "./fixtures";

const OUT = "/home3/adnan/repos/SpeechRelay/docs/planning/2026-09-24/playground-231/shots";
for (const [state, account] of [["signed-out", SIGNED_OUT], ["signed-in", SIGNED_IN]] as const) {
  for (const width of [375, 768, 1440]) {
    test(`${state} ${width}`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await installFakeSocket(page);
      await stubApi(page, {}, [account]);
      await page.goto("/");
      await expect(page.getByRole("heading", { name: "How it works" })).toBeVisible();
      const m = await page.evaluate(() => {
        const color = (el: Element | null) => (el ? getComputedStyle(el).color : "none");
        const card = document.querySelector("main section")!.getBoundingClientRect();
        return {
          h1: color(document.querySelector("h1")),
          howItWorks: color(document.getElementById("how-it-works-title")),
          speakerLimit: color(document.getElementById("speaker-limit-title")),
          bodyCopy: color(document.querySelector("#how-it-works-title + p")),
          leftGap: Math.round(card.left),
          rightGap: Math.round(innerWidth - card.right),
          overflow: document.documentElement.scrollWidth - innerWidth,
        };
      });
      const order: string[] = [];
      for (let i = 0; i < 14; i++) {
        await page.keyboard.press("Tab");
        order.push(await page.evaluate(() => {
          const el = document.activeElement as HTMLElement;
          return `${el.tagName.toLowerCase()}:${(el.textContent || el.getAttribute("aria-label") || "").trim().slice(0, 24)}:${getComputedStyle(el).outlineStyle}`;
        }));
      }
      console.log(state, width, JSON.stringify(m), "\n  tab:", order.join(" | "));
      expect(m.howItWorks).toBe(m.h1);
      expect(m.overflow).toBe(0);
      await page.keyboard.press("Escape");
      await page.evaluate(() => (document.activeElement as HTMLElement)?.blur());
      await page.screenshot({ path: `${OUT}/${state}-${width}.png`, fullPage: true });
    });
  }
}
