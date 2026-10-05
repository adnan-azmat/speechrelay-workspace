// Live capture for #313: each page at 375, 768 and 1440 px, with console
// errors, CSP violations, every request that leaves the page's origin, the
// analytics requests and their bodies, and the cookies the page set.
// The production script sends nothing from a browser that reports
// navigator.webdriver or "Headless" in its user agent, so VISIT=1 makes
// one counted visit per URL at 1440 px with both hidden, to read the beacon.
// usage: OUT=<dir> [VISIT=1] node capture.cjs <url> [<url> ...]
const {
  chromium,
} = require("../../../../speechrelay-play/node_modules/@playwright/test");
const fs = require("node:fs");
const path = require("node:path");
const out = process.env.OUT;
fs.mkdirSync(out, { recursive: true });

(async () => {
  const browser = await chromium.launch();
  const report = [];
  for (const url of process.argv.slice(2)) {
    const visit = process.env.VISIT === "1";
    for (const width of visit ? [1440] : [375, 768, 1440]) {
      const context = await browser.newContext({
        reducedMotion: "reduce",
        ...(visit && {
          userAgent:
            "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36",
        }),
      });
      if (visit)
        await context.addInitScript(() =>
          Object.defineProperty(Navigator.prototype, "webdriver", {
            get: () => false,
          }),
        );
      const page = await context.newPage();
      await page.setViewportSize({ width, height: 900 });
      const origin = new URL(url).origin;
      const errors = [];
      const offOrigin = [];
      const insights = [];
      page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
      page.on("pageerror", (e) => errors.push(e.message));
      page.on("request", (r) => {
        const u = new URL(r.url());
        if (u.origin !== origin && !u.protocol.startsWith("data"))
          offOrigin.push(r.url());
        if (u.pathname.startsWith("/_vercel/insights/"))
          insights.push({ method: r.method(), url: r.url(), body: r.postData() });
      });
      await page.addInitScript(() => {
        window.__csp = [];
        document.addEventListener("securitypolicyviolation", (e) =>
          window.__csp.push(`${e.violatedDirective} ${e.blockedURI}`),
        );
      });
      const response = await page.goto(url, { waitUntil: "networkidle" });
      await page.evaluate(() => document.fonts.ready);
      await page.waitForTimeout(visit ? 4000 : 1500);
      const name = `${new URL(url).hostname.split(".")[0]}${new URL(url).pathname.replace(/\//g, "_")}-${width}.png`;
      await page.screenshot({ path: path.join(out, name), fullPage: true });
      report.push({
        url,
        width,
        status: response.status(),
        screenshot: name,
        csp: await page.evaluate(() => window.__csp),
        errors,
        offOrigin,
        insights,
        cookies: (await context.cookies()).map((c) => c.name),
        localStorage: await page.evaluate(() => Object.keys(localStorage)),
      });
      await context.close();
    }
  }
  await browser.close();
  fs.writeFileSync(
    path.join(out, "report.json"),
    JSON.stringify(report, null, 2) + "\n",
  );
  console.log(JSON.stringify(report.map((r) => [r.url, r.width, r.status, r.csp.length, r.errors.length, r.offOrigin.length, r.insights.length, r.cookies.length])));
})();
