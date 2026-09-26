// #99: read the first retention-sweep deletion and the exempt user's erasure,
// then put the limited user back on 30 days. Run after the 03:00Z cron and
// after `live.mjs login --as limited` and `--as exempt`.
//
//   node sweep.mjs read       history + each staged id + erasure status
//   node sweep.mjs restore    limited user's playground retention -> 30 days
//
// Never prints cookies, tokens or the test-login secret.
import { homedir } from "node:os";
import { createRequire } from "node:module";
const require = createRequire("/home3/adnan/repos/SpeechRelay/speechrelay-play/package.json");
const { request } = require("@playwright/test");

const APP = "https://app.speechrelay.online";
const stateDir = process.env.LIVE_STATE_DIR ?? `${homedir()}/.cache/speechrelay-live`;
const ctxOf = (kind) =>
  request.newContext({ storageState: `${stateDir}/${kind}-state.json`, extraHTTPHeaders: { Origin: APP }, maxRedirects: 0 });
const log = (k, v) => console.log(new Date().toISOString(), k, JSON.stringify(v));

// Staged on 2026-09-25 08:10:55Z when the limited user's retention went Off.
const STAGED = [
  "7aa0bad89d4042deab9ff4b954c8647a",
  "c1ea8b7d489d41eabedc49f3a61cac50",
  "713febe59f3340b7b480b0adc5632890",
  "297549f73ac54ac6b3b0821c34c8a0c9",
];

const steps = {
  async read() {
    const limited = await ctxOf("limited");
    const r = await limited.get(`${APP}/api/sessions`);
    const b = await r.json();
    const ids = (b.sessions ?? []).map((s) => s.session_id);
    log("history", { status: r.status(), sync_progress: b.sync_progress, count: ids.length, ids });
    const retention = await (await limited.get(`${APP}/api/settings/retention`)).json();
    log("retention-now", { playground_retention_seconds: retention.playground_retention_seconds });
    for (const staged of STAGED) {
      const full = staged.length === 32 ? staged : ids.find((id) => id.startsWith(staged));
      const listed = ids.some((id) => id.startsWith(staged));
      if (!full) {
        log("staged", { id: staged, listed, get: "no full id known" });
        continue;
      }
      const g = await limited.get(`${APP}/api/sessions/${full}`);
      log("staged", { id: staged, listed, get: g.status() });
    }
    const unknown = await limited.get(`${APP}/api/sessions/${"0".repeat(32)}`);
    log("unknown-id", { get: unknown.status() });
    const exempt = await ctxOf("exempt");
    const e = await exempt.get(`${APP}/api/account/content-erasure`);
    log("erasure-status", { status: e.status(), body: await e.json().catch(() => null) });
  },

  async restore() {
    const limited = await ctxOf("limited");
    const url = `${APP}/api/settings/retention`;
    const put = await limited.fetch(url, { method: "PUT", data: { surface: "playground", retention_seconds: 2592000 } });
    log("retention-restore", { status: put.status(), body: await put.json().catch(() => null) });
    const back = await (await limited.get(url)).json();
    log("retention-read", { playground_retention_seconds: back.playground_retention_seconds });
  },
};

await steps[process.argv[2]]();
