// Screenshots and keyboard walk for #330 and #332 against a local play build
// served on :3100 with the e2e origins; the account route is stubbed.
// Run from speechrelay-play: node <this file> <out dir>
const { chromium } = require("@playwright/test");
const out = process.argv[2];
const accounts = {
  "signed-in": { signed_in: true, name: "Ada", provider: "github" },
  "signed-out": { signed_in: false },
};
(async () => {
  const browser = await chromium.launch();
  const report = [];
  for (const [state, body] of Object.entries(accounts)) {
    for (const path of ["/", "/no-such-page"]) {
      for (const width of [375, 768, 1440]) {
        const page = await browser.newPage();
        await page.setViewportSize({ width, height: 900 });
        let accountCalls = 0;
        await page.route("**/api/**", (route) => route.abort());
        await page.route("**/api/playground/status", (route) =>
          route.fulfill({ status: 200, contentType: "application/json", body: '{"fleet":"up"}' }));
        await page.route("**/api/playground/account", (route) => {
          accountCalls++;
          return route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify(body) });
        });
        await page.goto(`http://127.0.0.1:3100${path}`, { waitUntil: "networkidle" });
        const name = `${path === "/" ? "home" : "404"}-${state}-${width}`;
        await page.screenshot({ path: `${out}/${name}.png`, fullPage: path !== "/" });
        const header = (await page.getByRole("navigation", { name: "Account" }).innerText().catch(() => "")).replace(/\s+/g, " ");
        const footer = (await page.getByRole("navigation", { name: "Access" }).innerText().catch(() => "")).replace(/\s+/g, " ");
        const signInLine = await page.getByText("Sign in with Google or GitHub to start.", { exact: true }).count();
        const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth);
        const stops = [];
        if (width === 1440) {
          for (let i = 0; i < 12; i++) {
            await page.keyboard.press("Tab");
            stops.push(await page.evaluate(() => {
              const el = document.activeElement;
              const style = getComputedStyle(el);
              return `${el.tagName.toLowerCase()}:${(el.textContent || el.getAttribute("aria-label") || "").trim().slice(0, 30)}${style.outlineStyle !== "none" ? " [ring]" : " [NO RING]"}`;
            }));
          }
        }
        report.push({ name, accountCalls, header, footer, signInLine, scrollWidth, stops });
        await page.close();
      }
    }
  }
  console.log(JSON.stringify(report, null, 1));
  await browser.close();
  process.exit(0);
})();
