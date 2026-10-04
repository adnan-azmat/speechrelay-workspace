// #305: screenshots at 375/768/1440 px, page overflow, and a keyboard walk of
// the rendered usage fixture. node capture.cjs <fixture-dir> <shots-dir> <port>
const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");
const { chromium } = require(
  path.resolve(__dirname, "../../../../speechrelay-play/node_modules/@playwright/test"),
);
const [dir, shots, port] = process.argv.slice(2);
fs.mkdirSync(shots, { recursive: true });
const types = { ".js": "text/javascript", ".css": "text/css", ".woff2": "font/woff2", ".html": "text/html" };
const server = http
  .createServer((req, res) => {
    const name = new URL(req.url, "http://x").pathname.slice(1) || "index.html";
    const file = path.join(dir, name);
    if (!fs.existsSync(file)) return res.writeHead(404).end();
    res.writeHead(200, { "content-type": types[path.extname(file)] || "application/octet-stream" });
    fs.createReadStream(file).pipe(res);
  })
  .listen(Number(port), "127.0.0.1");
(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  const results = [];
  for (const kase of ["expired", "revoked", "mixed"]) {
    for (const width of [375, 768, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(`http://127.0.0.1:${port}/?case=${kase}`);
      await page.waitForSelector("#usage-quota-heading");
      const file = `${kase}-${width}.png`;
      await page.screenshot({ path: path.join(shots, file), fullPage: true });
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      const text = await page.locator("main").innerText();
      const focus = [];
      if (kase === "mixed") {
        await page.locator("body").click({ position: { x: 1, y: 1 } });
        for (let i = 0; i < 12; i += 1) {
          await page.keyboard.press("Tab");
          focus.push(
            await page.evaluate(() => {
              const el = document.activeElement;
              const style = getComputedStyle(el);
              return {
                tag: el.tagName,
                name: el.getAttribute("aria-label") || el.textContent.trim().slice(0, 40),
                outline: `${style.outlineStyle} ${style.outlineWidth}`,
              };
            }),
          );
        }
      }
      results.push({ kase, width, file, overflow, text, focus });
    }
  }
  fs.writeFileSync(path.join(shots, "results.json"), JSON.stringify(results, null, 1));
  await browser.close();
  server.close();
})();
