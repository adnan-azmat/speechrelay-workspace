// Screenshots at 375/768/1440 plus a keyboard walk of header and footer.
// Usage: node shots.cjs <label>   (label: before | after)
const { chromium } = require("/home3/adnan/repos/SpeechRelay/speechrelay-play/node_modules/@playwright/test");
const path = require("path");
const label = process.argv[2] || "after";
const out = path.join(__dirname, "shots", label);
require("fs").mkdirSync(out, { recursive: true });
const pages = [
  ["www-home", "http://localhost:4101/"],
  ["www-pricing", "http://localhost:4101/pricing"],
  ["docs-home", "http://localhost:4102/"],
  ["play-home", "http://localhost:4103/"],
  ["control-signin", "http://localhost:4104/signin"],
];
(async () => {
  const browser = await chromium.launch();
  const report = [];
  for (const [name, url] of pages) {
    for (const width of [375, 768, 1440]) {
      const page = await browser.newPage({ viewport: { width, height: 900 } });
      const errors = [];
      page.on("pageerror", (e) => errors.push(e.message));
      await page.goto(url, { waitUntil: "networkidle" }).catch((e) => errors.push(String(e)));
      await page.screenshot({ path: `${out}/${name}-${width}.png`, fullPage: true });
      const geo = await page.evaluate(() => {
        const box = (sel) => { const e = document.querySelector(sel); if (!e) return null; const r = e.getBoundingClientRect(); return [Math.round(r.left), Math.round(r.right)]; };
        const h1 = document.querySelector("main h1");
        return { lockup: box("header a[href='https://www.speechrelay.online']"), h1: h1 ? [Math.round(h1.getBoundingClientRect().left)] : null, footer: box("footer > div"), overflow: document.documentElement.scrollWidth > innerWidth };
      });
      report.push({ name, width, ...geo, errors });
      await page.close();
    }
  }
  // Keyboard: tab through header at 1440 and 375 (menu), and the footer.
  for (const [name, url] of pages) {
    for (const width of [1440, 375]) {
      const page = await browser.newPage({ viewport: { width, height: 900 } });
      await page.goto(url, { waitUntil: "networkidle" }).catch(() => {});
      const stops = [];
      for (let i = 0; i < 8; i++) {
        await page.keyboard.press("Tab");
        stops.push(await page.evaluate(() => { const a = document.activeElement; const s = getComputedStyle(a); return `${a.tagName}:${(a.textContent||"").trim().slice(0,30)}|outline=${s.outlineStyle}/${s.outlineWidth}`; }));
      }
      if (width === 375) {
        const btn = page.locator("button[aria-controls='site-menu']");
        await btn.focus(); await page.keyboard.press("Enter");
        const expanded = await btn.getAttribute("aria-expanded");
        await page.screenshot({ path: `${out}/${name}-menu-open-375.png` });
        await page.keyboard.press("Tab");
        const firstInMenu = await page.evaluate(() => document.activeElement.textContent.trim());
        await page.keyboard.press("Escape");
        const back = await page.evaluate(() => document.activeElement.getAttribute("aria-controls"));
        stops.push(`menu: expanded=${expanded} first=${firstInMenu} escape-returns=${back === "site-menu"}`);
      }
      // footer: focus first footer link and tab through it
      const footerStops = await page.evaluate(() => [...document.querySelectorAll("footer a")].map((a) => a.textContent.trim()));
      await page.locator("footer a").first().focus();
      await page.screenshot({ path: `${out}/${name}-footer-focus-${width}.png`, clip: await page.locator("footer").boundingBox() }).catch(()=>{});
      report.push({ name, width, keyboard: stops, footerLinks: footerStops });
      await page.close();
    }
  }
  await browser.close();
  require("fs").writeFileSync(path.join(__dirname, "logs", `report-${label}.json`), JSON.stringify(report, null, 1));
  console.log(JSON.stringify(report.filter(r=>r.errors?.length||r.overflow), null, 1));
})();
