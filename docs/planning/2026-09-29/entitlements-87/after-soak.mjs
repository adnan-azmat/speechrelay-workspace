// #87, run after the #261 soak so it does not disturb it: the third creation
// transport (POST /v1/transcriptions) and the admin routes, with a playground
// token (exempt test user). Every request here is refused before any audio is
// read, so no session is created. Prints no token.
//
//   node after-soak.mjs      (after `live.mjs login --as exempt`)
import { homedir } from "node:os";
import { createRequire } from "node:module";
const require = createRequire("/home3/adnan/repos/SpeechRelay/speechrelay-play/package.json");
const { request } = require("@playwright/test");

const APP = "https://app.speechrelay.online";
const PLAY = "https://play.speechrelay.online";
const API = "https://api.speechrelay.online";
const log = (k, v) => console.log(new Date().toISOString(), k, JSON.stringify(v));

const cookies = await request.newContext({ storageState: `${homedir()}/.cache/speechrelay-live/exempt-state.json`, extraHTTPHeaders: { Origin: PLAY } });
const grant = await (await cookies.post(`${APP}/api/playground/token`)).json();
log("token", { ok: typeof grant.token === "string", store_content: grant.store_content });
const api = await request.newContext({ extraHTTPHeaders: { Authorization: `Bearer ${grant.token}` } });

for (const [name, method, path] of [
  ["transcriptions-ts-mode", "post", "/v1/transcriptions?mode=ts_asr"],
  ["transcriptions-nine-speakers", "post", "/v1/transcriptions?expected_num_speakers=9"],
  ["metrics-admin", "get", "/metrics"],
  ["metadata-admin", "get", "/v1/metadata"],
]) {
  const r = await api[method](`${API}${path}`, method === "post" ? { data: Buffer.alloc(0) } : {});
  log(name, { status: r.status(), body: await r.text() });
}
