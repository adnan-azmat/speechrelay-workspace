// Downloads a stored session's JSON lines and audio through control, as its
// owner (exempt test user's saved state). Prints line counts only.
//   node fetch.mjs <session-id> <out-dir> [audio-out.wav]
import { writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { createRequire } from "node:module";
const require = createRequire("/home3/adnan/repos/SpeechRelay/speechrelay-play/package.json");
const { request } = require("@playwright/test");
const [id, out, wav] = process.argv.slice(2);
const APP = "https://app.speechrelay.online";
const state = `${process.env.LIVE_STATE_DIR ?? `${homedir()}/.cache/speechrelay-live`}/exempt-state.json`;
const ctx = await request.newContext({ storageState: state, extraHTTPHeaders: { Origin: APP } });
const lines = await (await ctx.get(`${APP}/api/sessions/${id}/download?format=json`)).text();
writeFileSync(`${out}/stored.jsonl`, lines);
const types = {};
for (const l of lines.split("\n").filter(Boolean)) { const t = JSON.parse(l).type; types[t] = (types[t] ?? 0) + 1; }
console.log(JSON.stringify({ id, types }));
const text = await (await ctx.get(`${APP}/api/sessions/${id}/download`)).text();
writeFileSync(`${out}/control.txt`, text);
if (wav) {
  const r = await ctx.get(`${APP}/api/sessions/${id}/download?format=audio`);
  writeFileSync(wav, await r.body());
  console.log(JSON.stringify({ audio_status: r.status(), bytes: (await r.body()).length }));
}
