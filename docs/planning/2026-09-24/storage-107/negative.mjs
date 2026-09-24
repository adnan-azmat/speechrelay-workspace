// #87 live negative checks against the fleet, as the #238 test user.
//
//   node negative.mjs <proof out-dir>     (after proof.mjs login)
// One playground token tries what its scopes forbid; a second token (another
// key id, so another principal) tries to attach to the first token's open
// session. Never prints a token.
import { createRequire } from "node:module";
const require = createRequire("/home3/adnan/repos/SpeechRelay/speechrelay-play/package.json");
const { request } = require("@playwright/test");

const APP = "https://app.speechrelay.online";
const PLAY = "https://play.speechrelay.online";
const WS = "wss://api.speechrelay.online";
const log = (k, v) => console.log(new Date().toISOString(), k, JSON.stringify(v));
const ctx = await request.newContext({ storageState: `${process.argv[2]}/state.json`, extraHTTPHeaders: { Origin: PLAY } });

async function token() {
  const r = await ctx.post(`${APP}/api/playground/token`);
  const b = await r.json();
  log("token", { status: r.status(), store_content: b.store_content, error: b.error?.code });
  return b.token;
}

// Opens a socket, sends `first` if given, and reports every event and the close.
function probe(path, tok, first, { holdMs = 0 } = {}) {
  return new Promise((resolve) => {
    const events = [];
    const ws = new WebSocket(`${WS}${path}`, ["dicon.v1", `bearer.${tok}`]);
    const done = (close) => resolve({ events, close, ws });
    ws.onopen = () => first && ws.send(JSON.stringify(first));
    ws.onmessage = (m) => {
      const e = JSON.parse(m.data);
      events.push({ type: e.type, code: e.code, session_id: e.session_id, message: e.message });
      if (e.type === "session.accepted" && holdMs) setTimeout(() => done(null), 0);
    };
    ws.onclose = (c) => done({ code: c.code, reason: c.reason });
  });
}

const create = (extra) => ({ type: "session.create", protocol_version: "1.0", mode: "mt_asr", expected_num_speakers: 2, ...extra });
const a = await token();
for (const [name, msg] of [
  ["ts-mode", create({ mode: "ts_asr" })],
  ["three-speakers", create({ expected_num_speakers: 3 })],
  ["auto-speakers", create({ expected_num_speakers: "auto" })],
  ["store-without-scope", create({ store_content: true, retention_seconds: 2592000 })],
]) {
  const r = await probe("/v1/stream", a, msg);
  log(name, { events: r.events, close: r.close });
}

// Ownership: A holds an accepted session open; B, a different key, attaches to it.
const held = await probe("/v1/stream", a, create({}), { holdMs: 1 });
const sid = held.events.find((e) => e.type === "session.accepted")?.session_id;
log("held", { accepted: Boolean(sid) });
const b = await token();
const other = await probe(`/v1/sessions/${sid}/stream`, b, null);
const unknown = await probe(`/v1/sessions/${"0".repeat(32)}/stream`, b, null);
log("attach-other-principal", { events: other.events, close: other.close });
log("attach-unknown", { events: unknown.events, close: unknown.close });
log("byte-identical", JSON.stringify(other.close) === JSON.stringify(unknown.close) && JSON.stringify(other.events) === JSON.stringify(unknown.events));
held.ws.send(JSON.stringify({ type: "session.cancel" }));
held.ws.close();
