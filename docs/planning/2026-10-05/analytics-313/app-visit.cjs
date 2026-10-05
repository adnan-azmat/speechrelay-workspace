// One counted visit to a dashboard session page as the exempt test login
// (storage state from live-checks' login), and one to the playground, with
// navigator.webdriver hidden because the production script ignores
// automated browsers. Records the beacon each page sent.
// usage: STATE=<state.json> SESSION=<id> OUT=<dir> node app-visit.cjs
const {
  chromium,
} = require("../../../../speechrelay-play/node_modules/@playwright/test");
const fs = require("node:fs");
const path = require("node:path");
const out = process.env.OUT;
fs.mkdirSync(out, { recursive: true });
const UA =
  "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36";
const visits = [
  {
    name: "app-session",
    url: `https://app.speechrelay.online/dashboard/sessions/${process.env.SESSION}?from=probe#audio`,
    state: process.env.STATE,
  },
  { name: "play", url: "https://play.speechrelay.online/?probe=1" },
];

(async () => {
  const browser = await chromium.launch();
  const report = [];
  for (const visit of visits) {
    const context = await browser.newContext({
      userAgent: UA,
      reducedMotion: "reduce",
      viewport: { width: 1440, height: 900 },
      ...(visit.state && { storageState: visit.state }),
    });
    await context.addInitScript(() => {
      Object.defineProperty(Navigator.prototype, "webdriver", {
        get: () => false,
      });
      window.__csp = [];
      document.addEventListener("securitypolicyviolation", (e) =>
        window.__csp.push(`${e.violatedDirective} ${e.blockedURI}`),
      );
    });
    const page = await context.newPage();
    const origin = new URL(visit.url).origin;
    const insights = [];
    const offOrigin = [];
    const errors = [];
    page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
    page.on("request", (r) => {
      const u = new URL(r.url());
      if (u.origin !== origin && u.protocol.startsWith("http"))
        offOrigin.push(u.origin);
      if (u.pathname.startsWith("/_vercel/insights/"))
        insights.push({ method: r.method(), path: u.pathname, body: r.postData() });
    });
    const response = await page.goto(visit.url, { waitUntil: "networkidle" });
    await page.waitForTimeout(4000);
    await page.screenshot({ path: path.join(out, `${visit.name}-1440.png`) });
    report.push({
      name: visit.name,
      status: response.status(),
      finalPath: new URL(page.url()).pathname.replace(process.env.SESSION, "<id>"),
      heading: await page.locator("h1").first().textContent().catch(() => null),
      csp: await page.evaluate(() => window.__csp),
      errors,
      offOrigin: [...new Set(offOrigin)],
      insights,
    });
    await context.close();
  }
  await browser.close();
  fs.writeFileSync(path.join(out, "report.json"), JSON.stringify(report, null, 2) + "\n");
  console.log(JSON.stringify(report, null, 1));
})();
