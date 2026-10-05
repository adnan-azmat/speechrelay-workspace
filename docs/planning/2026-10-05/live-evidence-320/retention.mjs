// Read or set the limited test user's playground history setting (#320 item 5).
//   node retention.mjs get | set <seconds>
import { homedir } from "node:os";
import { createRequire } from "node:module";
const require = createRequire("/home3/adnan/repos/SpeechRelay/speechrelay-play/package.json");
const { request } = require("@playwright/test");
const APP = "https://app.speechrelay.online";
const ctx = await request.newContext({ storageState: `${homedir()}/.cache/speechrelay-live/limited-state.json`, extraHTTPHeaders: { Origin: APP } });
const [op, seconds] = process.argv.slice(2);
if (op === "set") {
  const r = await ctx.put(`${APP}/api/settings/retention`, { data: { surface: "playground", retention_seconds: Number(seconds) } });
  console.log(new Date().toISOString(), "set", r.status(), JSON.stringify(await r.json()));
}
const g = await ctx.get(`${APP}/api/settings/retention`);
console.log(new Date().toISOString(), "get", g.status(), JSON.stringify({ playground_retention_seconds: (await g.json()).playground_retention_seconds }));
