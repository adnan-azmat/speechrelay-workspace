const path = require("node:path"),
  fs = require("node:fs"),
  Module = require("node:module");
const root = path.resolve(__dirname, "../../../../speechrelay-play");
const { chromium, expect } = require(root + "/node_modules/@playwright/test");
const ts = require(root + "/node_modules/typescript");
const file = root + "/e2e/fixtures.ts",
  m = new Module(file, module);
m.filename = file;
m.paths = Module._nodeModulePaths(root + "/e2e");
m._compile(
  ts.transpileModule(fs.readFileSync(file, "utf8"), {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
    },
  }).outputText,
  file,
);
const f = m.exports;
(async () => {
  const b = await chromium.launch({
    args: [
      "--use-fake-ui-for-media-stream",
      "--use-fake-device-for-media-stream",
      "--autoplay-policy=no-user-gesture-required",
    ],
  });
  const results = [];
  try {
    for (const width of [375, 768, 1440]) {
      const c = await b.newContext({
          baseURL: "http://127.0.0.1:3254",
          viewport: { width, height: 950 },
          reducedMotion: "reduce",
        }),
        p = await c.newPage();
      const capture = async (state) => {
        const fig = p
          .locator("figure")
          .filter({ has: p.getByText("Speech to text", { exact: true }) });
        await expect(fig).toBeVisible();
        await expect(fig.locator("[data-turn]")).toHaveCount(3);
        expect(await fig.locator("[data-speaker=noor]").count()).toBe(0);
        await expect(
          fig.getByText("By the river.", { exact: true }),
        ).toBeVisible();
        expect(
          await p.evaluate(
            () => document.documentElement.scrollWidth > innerWidth,
          ),
        ).toBe(false);
        await fig.scrollIntoViewIfNeeded();
        await p.screenshot({
          path: path.join(__dirname, `play-conversation-${state}-${width}.png`),
        });
        results.push({
          width,
          state,
          fixture: true,
          twoSpeakers: true,
          turns: 3,
          noOverflow: true,
        });
      };
      await f.openPlayground(p);
      await capture("idle");
      await p
        .getByRole("button", { name: "Start microphone", exact: true })
        .focus();
      await expect(
        p.getByRole("button", { name: "Start microphone", exact: true }),
      ).toBeFocused();
      await f.seedTranscript(p);
      await p.evaluate(() =>
        window.__driveSocket({ type: "session.completed" }),
      );
      await expect(
        p.getByRole("heading", { name: "Session complete", exact: true }),
      ).toBeVisible();
      await capture("complete");
      await c.close();
      const signed = await b.newContext({
          baseURL: "http://127.0.0.1:3254",
          viewport: { width, height: 950 },
          reducedMotion: "reduce",
        }),
        q = await signed.newPage();
      await f.installFakeSocket(q);
      await f.stubApi(q, {}, [f.SIGNED_OUT]);
      await q.goto("/");
      await expect(
        q.getByRole("link", {
          name: "Sign in with Google or GitHub",
          exact: true,
        }),
      ).toBeVisible();
      const fig = q
        .locator("figure")
        .filter({ has: q.getByText("Speech to text", { exact: true }) });
      await fig.scrollIntoViewIfNeeded();
      await q.screenshot({
        path: path.join(__dirname, `play-conversation-signed-out-${width}.png`),
      });
      expect(await fig.locator("[data-speaker=noor]").count()).toBe(0);
      await signed.close();
      const nojs = await b.newPage({
        javaScriptEnabled: false,
        viewport: { width, height: 950 },
      });
      await nojs.goto("http://127.0.0.1:3254/");
      await expect(
        nojs.getByText("Speech to text", { exact: true }),
      ).toBeVisible();
      await expect(nojs.locator("[data-turn]")).toHaveCount(3);
      await nojs.close();
    }
    fs.writeFileSync(
      path.join(__dirname, "play-configured.json"),
      JSON.stringify(results, null, 2),
    );
    console.log(
      "PASS: two-person idle/complete/signed-out fixtures, no-JS content, focus and widths",
    );
  } finally {
    await b.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
