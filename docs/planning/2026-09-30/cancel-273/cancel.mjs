// #273: a recorded playground session that the client abandons mid-stream
// (socket closed with no stream.end), so the worker cancels it and it gets no
// transcript.final. As the exempt test user (saved state from `live.mjs login`).
//
//   node cancel.mjs <clip.wav 16 kHz mono PCM16> <seconds> <out-dir>
import { readFileSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { createRequire } from "node:module";
const require = createRequire("/home3/adnan/repos/SpeechRelay/speechrelay-play/package.json");
const { request } = require("@playwright/test");

const [clip, seconds, out] = process.argv.slice(2);
const APP = "https://app.speechrelay.online";
const state = `${process.env.LIVE_STATE_DIR ?? `${homedir()}/.cache/speechrelay-live`}/exempt-state.json`;
const log = (k, v) => console.log(new Date().toISOString(), k, JSON.stringify(v));
const buf = readFileSync(clip);
const audio = buf.subarray(buf.indexOf("data") + 8);
const ctx = await request.newContext({ storageState: state, extraHTTPHeaders: { Origin: "https://play.speechrelay.online" } });
const grant = await (await ctx.post(`${APP}/api/playground/token`)).json();
log("token", { store_content: grant.store_content });
const ws = new WebSocket("wss://api.speechrelay.online/v1/stream", ["dicon.v1", `bearer.${grant.token}`]);
ws.binaryType = "arraybuffer";
const seen = { partials: 0, finals: 0, sessionId: null };
ws.onopen = () => ws.send(JSON.stringify({ type: "session.create", protocol_version: "1.0", mode: "mt_asr", expected_num_speakers: 2, store_content: true, retention_seconds: grant.retention_seconds }));
ws.onmessage = (m) => {
  if (typeof m.data !== "string") return;
  const e = JSON.parse(m.data);
  if (e.type === "transcript.partial") seen.partials++;
  if (e.type === "transcript.final") seen.finals++;
  if (e.type !== "session.accepted") return;
  seen.sessionId = e.session_id;
  ws.send(JSON.stringify({ type: "stream.start" }));
  const started = Date.now();
  let sent = 0;
  const tick = () => {
    const due = Math.floor((Date.now() - started) / 100) + 1;
    while (sent < due && sent < Number(seconds) * 10) { ws.send(audio.subarray(sent * 3200, (sent + 1) * 3200)); sent++; }
    if (sent >= Number(seconds) * 10) {
      log("abandon", { ...seen, sent_seconds: sent / 10 });
      writeFileSync(`${out}/cancel.json`, JSON.stringify({ ...seen, sent_seconds: sent / 10 }));
      ws.close(1000, "client left");
      return;
    }
    setTimeout(tick, 50);
  };
  tick();
};
ws.onclose = (c) => { log("closed", { code: c.code }); setTimeout(() => process.exit(0), 500); };
