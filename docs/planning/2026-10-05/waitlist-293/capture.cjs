// Local production www build only (next start on 127.0.0.1:3241). The waitlist
// POST to the app origin is intercepted by Playwright and never leaves this
// machine; every other off-origin request is aborted. Fixture evidence only.
// usage: OUT=<dir> node capture.cjs
const {
  chromium,
} = require("../../../../speechrelay-play/node_modules/@playwright/test");
const fs = require("node:fs");
const out = process.env.OUT;
fs.mkdirSync(out, { recursive: true });
const BASE = "http://127.0.0.1:3241/waitlist";

async function open(browser, width, answer) {
  const page = await browser.newPage({ reducedMotion: "reduce" });
  await page.setViewportSize({ width, height: 900 });
  const posts = [];
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.route("**/*", (route) => {
    const url = new URL(route.request().url());
    if (url.pathname === "/api/waitlist" && url.hostname !== "127.0.0.1") {
      posts.push({ method: route.request().method(), at: Date.now() });
      return answer(route);
    }
    return url.hostname === "127.0.0.1" ? route.continue() : route.abort();
  });
  await page.goto(BASE, { waitUntil: "networkidle" });
  await page.evaluate(() => document.fonts.ready);
  return { page, posts, errors };
}

const state = (page) =>
  page.evaluate(() => {
    const button = document.querySelector("form button[type=submit]");
    const message = document.querySelector("form p[role]");
    const a = document.activeElement;
    return {
      button: button.textContent,
      ariaDisabled: button.getAttribute("aria-disabled"),
      disabled: button.disabled,
      focused: a === button ? "submit button" : a.id || a.tagName.toLowerCase(),
      outline: getComputedStyle(a).outlineStyle,
      message: message && { role: message.getAttribute("role"), text: message.textContent },
      values: [...document.querySelectorAll("form input")].map((i) => i.value),
      emailInvalid: document.querySelector("#waitlist-email").getAttribute("aria-invalid"),
      horizontalScroll: document.documentElement.scrollWidth > innerWidth,
    };
  });

async function fillByKeyboard(page) {
  await page.focus("#waitlist-name");
  await page.keyboard.type("Ada Fixture");
  await page.keyboard.press("Tab");
  await page.keyboard.type("ada@example.test");
  await page.keyboard.press("Tab");
  await page.keyboard.type("Fixture Org");
}

(async () => {
  const browser = await chromium.launch();
  const results = [];
  for (const width of [375, 768, 1440]) {
    // 1. The answer never comes: one POST however often the reader submits,
    //    focus stays on the button, and the form comes back with its values.
    const stalled = await open(browser, width, () => new Promise(() => {}));
    const p = stalled.page;
    await fillByKeyboard(p);
    await p.keyboard.press("Tab"); // to the submit button
    await p.keyboard.press("Enter");
    await p.keyboard.press("Enter");
    // force: Playwright waits out aria-disabled, which would click only after
    // the form came back; a real pointer press lands during the wait.
    await p.click("form button[type=submit]", { force: true });
    await p.waitForTimeout(300);
    const pending = await state(p);
    await p.screenshot({ path: `${out}/pending-${width}.png`, fullPage: true });
    const started = Date.now();
    await p.waitForSelector("form p[role]", { timeout: 30000 });
    const settledAfterMs = Date.now() - started;
    const unknown = await state(p);
    await p.screenshot({ path: `${out}/unknown-${width}.png`, fullPage: true });
    const stalledPosts = stalled.posts.length;
    // 2. Submitting again from the unknown state, this time answered.
    await p.unroute("**/*");
    await p.route("**/*", (route) => {
      const url = new URL(route.request().url());
      if (url.pathname === "/api/waitlist" && url.hostname !== "127.0.0.1")
        return route.fulfill({ status: 200, contentType: "application/json", body: '{"ok":true}', headers: { "access-control-allow-origin": "*" } });
      return url.hostname === "127.0.0.1" ? route.continue() : route.abort();
    });
    await p.keyboard.press("Enter");
    await p.waitForFunction(() => document.querySelector("form p[role=status]"));
    const retried = await state(p);
    await p.screenshot({ path: `${out}/success-after-retry-${width}.png`, fullPage: true });
    // 3. An invalid address is still named and marked before any request.
    await p.fill("#waitlist-email", "not an address");
    await p.focus("#waitlist-email");
    await p.keyboard.press("Enter");
    await p.waitForFunction(() => document.querySelector("form p[role=alert]"));
    const invalid = await state(p);
    await p.screenshot({ path: `${out}/invalid-${width}.png`, fullPage: true });
    results.push({
      width,
      postsWhileStalled: stalledPosts,
      requests: stalled.posts.map((r) => ({ method: r.method, msFromFirst: r.at - stalled.posts[0].at })),
      pending,
      settledAfterMs,
      unknown,
      retried,
      invalid,
      errors: stalled.errors,
    });
    await p.close();
  }
  fs.writeFileSync(`${out}/waitlist.json`, JSON.stringify(results, null, 2));
  await browser.close();
  process.exit(0);
})();
