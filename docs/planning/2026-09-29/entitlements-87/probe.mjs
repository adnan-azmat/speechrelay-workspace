// #87 live checks on the served fleet (image cuq, HEAT4, 2x8), as the two
// test-login users. Run `live.mjs login --as exempt` and `--as limited` first.
//
//   node probe.mjs
//
// 1. Creation refusals on both transports (WebSocket /v1/stream and POST
//    /v1/sessions): a TS create, nine speakers, and store_content from a token
//    without the store_content scope (the limited user, retention set Off for
//    the token and restored to 30 days after).
// 2. Ownership: the exempt user (A) holds a streaming session on one worker,
//    so the other worker has fewer connections and nginx's least_conn sends
//    A's POST-created session S there, and every attach below lands on it too.
//    The limited user (B, another account and key) then attaches to S and
//    resumes S; each raw answer is compared with the same request for an id
//    nobody created. A's own attach to S is the positive control that S was
//    live on the worker B reached.
// Prints no token, cookie or secret. Session ids are public identifiers.
import { request as httpsRequest } from "node:https";
import { randomBytes } from "node:crypto";
import { homedir } from "node:os";
import { createRequire } from "node:module";
const require = createRequire("/home3/adnan/repos/SpeechRelay/speechrelay-play/package.json");
const { request } = require("@playwright/test");

const APP = "https://app.speechrelay.online";
const PLAY = "https://play.speechrelay.online";
const API = "api.speechrelay.online";
const state = (kind) => `${homedir()}/.cache/speechrelay-live/${kind}-state.json`;
const log = (k, v) => console.log(new Date().toISOString(), k, JSON.stringify(v));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const MONTH = 2592000;

async function ctx(kind, origin) {
  return request.newContext({ storageState: state(kind), extraHTTPHeaders: { Origin: origin } });
}
async function token(kind) {
  const r = await (await ctx(kind, PLAY)).post(`${APP}/api/playground/token`);
  const b = await r.json();
  log("token", { kind, status: r.status(), store_content: b.store_content, retention_seconds: b.retention_seconds, error: b.error?.code });
  return b;
}
async function retention(kind, seconds) {
  const r = await (await ctx(kind, APP)).put(`${APP}/api/settings/retention`, { data: { surface: "playground", retention_seconds: seconds } });
  log("retention", { kind, status: r.status(), body: await r.json() });
}

// A raw WebSocket upgrade, so a refusal before the upgrade is seen as the
// exact HTTP status and body, and one after it as the exact frames.
function upgrade(path, tok, first, { holdMs = 0, openMs = 0 } = {}) {
  return new Promise((resolve) => {
    const req = httpsRequest({
      host: API, path, method: "GET",
      headers: {
        Connection: "Upgrade", Upgrade: "websocket", "Sec-WebSocket-Version": "13",
        "Sec-WebSocket-Key": randomBytes(16).toString("base64"),
        "Sec-WebSocket-Protocol": `dicon.v1, bearer.${tok}`,
      },
    });
    req.on("response", (res) => {
      let body = "";
      res.on("data", (d) => (body += d));
      res.on("end", () => resolve({ http: res.statusCode, body }));
    });
    req.on("upgrade", (res, socket) => {
      const frames = [];
      let buf = Buffer.alloc(0);
      const send = (text) => {
        const payload = Buffer.from(text);
        const mask = randomBytes(4);
        const head = payload.length < 126 ? Buffer.from([0x81, 0x80 | payload.length]) : Buffer.from([0x81, 0xfe, payload.length >> 8, payload.length & 255]);
        socket.write(Buffer.concat([head, mask, payload.map((b, i) => b ^ mask[i % 4])]));
      };
      const finish = () => resolve({ http: 101, frames, send, socket });
      socket.on("data", (d) => {
        buf = Buffer.concat([buf, d]);
        while (buf.length >= 2) {
          let len = buf[1] & 127, at = 2;
          if (len === 126) { len = buf.readUInt16BE(2); at = 4; }
          if (buf.length < at + len) break;
          const op = buf[0] & 15, payload = buf.subarray(at, at + len);
          buf = buf.subarray(at + len);
          if (op === 1) {
            const e = JSON.parse(payload.toString());
            frames.push({ type: e.type, code: e.code, retryable: e.retryable, message: e.message, session_id: e.session_id });
            if (e.type === "session.accepted" && holdMs) setTimeout(finish, holdMs);
          }
          if (op === 8) { frames.push({ close: payload.length >= 2 ? payload.readUInt16BE(0) : null, reason: payload.subarray(2).toString() }); socket.end(); }
        }
      });
      socket.on("close", finish);
      // An attach gets no acceptance frame; report what arrived within openMs.
      if (openMs) setTimeout(finish, openMs);
      if (first) send(JSON.stringify(first));
    });
    req.end();
  });
}
const shown = (r) => ({ http: r.http, body: r.body, frames: r.frames });
const same = (a, b, sid) => JSON.stringify(shown(a)).replaceAll(sid, "<id>") === JSON.stringify(shown(b)).replaceAll("0".repeat(32), "<id>");

async function post(tok, body) {
  const c = await request.newContext();
  const r = await c.post(`https://${API}/v1/sessions`, { headers: { Authorization: `Bearer ${tok}` }, data: body });
  const text = await r.text();
  return { http: r.status(), body: text };
}

const create = (extra) => ({ type: "session.create", protocol_version: "1.0", mode: "mt_asr", expected_num_speakers: 2, ...extra });
const { type: _t, ...postCreate } = create({});

// 1. Creation refusals.
const a = await token("exempt");
await retention("limited", 0);
const b = await token("limited");
await retention("limited", MONTH);
for (const [name, tok, extra] of [
  ["ts-mode", a.token, { mode: "ts_asr" }],
  ["nine-speakers", a.token, { expected_num_speakers: 9 }],
  ["store-without-scope", b.token, { store_content: true, retention_seconds: MONTH }],
]) {
  log(`ws-${name}`, shown(await upgrade("/v1/stream", tok, create(extra))));
  log(`post-${name}`, await post(tok, { ...postCreate, ...extra }));
}

// 2. Ownership.
const held = await upgrade("/v1/stream", a.token, create({}), { holdMs: 500 });
log("held", { frames: held.frames });
const created = await post(a.token, postCreate);
const sid = JSON.parse(created.body).session_id;
log("post-create", { http: created.http, session_id: sid });
const unknown = "0".repeat(32);
for (const [name, path] of [["attach", (id) => `/v1/sessions/${id}/stream`], ["resume", (id) => `/v1/sessions/${id}/stream?last_seq=0`]]) {
  const other = await upgrade(path(sid), b.token);
  const none = await upgrade(path(unknown), b.token);
  log(`${name}-other-account`, shown(other));
  log(`${name}-unknown`, shown(none));
  log(`${name}-identical`, same(other, none, sid));
}
const own = await upgrade(`/v1/sessions/${sid}/stream`, a.token, null, { openMs: 1500 });
log("attach-owner", { http: own.http, body: own.body, frames: own.frames });
if (own.send) { own.send(JSON.stringify({ type: "session.cancel" })); await sleep(1000); own.socket.destroy(); }
if (held.send) { held.send(JSON.stringify({ type: "session.cancel" })); await sleep(1000); held.socket.destroy(); }
