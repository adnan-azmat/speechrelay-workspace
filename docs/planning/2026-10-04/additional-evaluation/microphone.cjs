// Local real Playground with existing fake socket and Chromium microphone.
const fs = require("node:fs"),
  path = require("node:path");
const root = path.resolve(__dirname, "../../../..");
const ts = require(root + "/speechrelay-play/node_modules/typescript");
require.extensions[".ts"] = (mod, file) =>
  mod._compile(
    ts.transpileModule(fs.readFileSync(file, "utf8"), {
      compilerOptions: {
        module: ts.ModuleKind.CommonJS,
        target: ts.ScriptTarget.ES2022,
        esModuleInterop: true,
      },
    }).outputText,
    file,
  );
const { chromium, expect } = require(
  root + "/speechrelay-play/node_modules/@playwright/test",
);
const { openPlayground, startSession, acceptSession } = require(
  root + "/speechrelay-play/e2e/fixtures.ts",
);
(async () => {
  const b = await chromium.launch({
    args: [
      "--use-fake-ui-for-media-stream",
      "--use-fake-device-for-media-stream",
      "--autoplay-policy=no-user-gesture-required",
    ],
  });
  const rows = [];
  for (const width of [375, 768, 1440]) {
    const ctx = await b.newContext({
      baseURL: "http://127.0.0.1:3100",
      viewport: { width, height: 900 },
      reducedMotion: "reduce",
    });
    const page = await ctx.newPage();
    await openPlayground(page);
    await page.evaluate(() => {
      const Native = window.AudioContext;
      window.__auditContexts = [];
      window.AudioContext = class extends Native {
        constructor(...args) {
          super(...args);
          window.__auditContexts.push(this);
        }
      };
    });
    await startSession(page);
    await acceptSession(page);
    await page.evaluate(() =>
      window.__driveSocket({
        type: "transcript.partial",
        speaker: "speaker_0",
        revision: 1,
        stable_prefix_words: 0,
        appended: ["Already", "received", "speech"],
        open_word: "",
        audio_end_s: 1,
      }),
    );
    await expect(
      page.getByRole("region", { name: "Conversation" }),
    ).toContainText("Already received speech");
    const event = await page.evaluate(() => {
      const t = window.__playwrightTracks[0];
      let dispatched = 0;
      t.addEventListener("ended", () => dispatched++);
      t.stop();
      t.dispatchEvent(new Event("ended"));
      return { trackState: t.readyState, dispatched };
    });
    await expect(
      page.getByRole("button", { name: "Finish session", exact: true }),
    ).toBeVisible();
    const state = await page.evaluate(() => ({
      tracks: window.__playwrightTracks.map((t) => t.readyState),
      contextStates: window.__auditContexts.map((c) => c.state),
      sockets: window.__playwrightSockets.map((s) => ({
        closed: s.closed,
        readyState: s.readyState,
        streamEnded: s.sent.some(
          (x) => !x.binary && JSON.parse(x.value).type === "stream.end",
        ),
      })),
    }));
    rows.push({
      width,
      event,
      state,
      finishStillVisible: await page
        .getByRole("button", { name: "Finish session", exact: true })
        .isVisible(),
      text: await page.locator("main").innerText(),
    });
    await page.screenshot({
      path: `/tmp/sr-additional-evaluation/microphone-ended-${width}.png`,
      fullPage: true,
    });
    await ctx.close();
  }
  await b.close();
  fs.writeFileSync(
    __dirname + "/microphone-results.json",
    JSON.stringify(rows, null, 2) + "\n",
  );
  console.log(
    JSON.stringify(
      rows.map(({ width, event, state, finishStillVisible }) => ({
        width,
        event,
        state,
        finishStillVisible,
      })),
      null,
      2,
    ),
  );
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
