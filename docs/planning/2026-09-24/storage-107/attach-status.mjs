// #107/#87: HTTP status of a reattach upgrade, which a browser WebSocket hides.
//   node attach-status.mjs <proof out-dir> <session id>
// Never prints a token.
import https from "node:https";
import { randomBytes } from "node:crypto";
import { createRequire } from "node:module";
const require = createRequire("/home3/adnan/repos/SpeechRelay/speechrelay-play/package.json");
const { request } = require("@playwright/test");

const ctx = await request.newContext({
  storageState: `${process.argv[2]}/state.json`,
  extraHTTPHeaders: { Origin: "https://play.speechrelay.online" },
});
const token = (await (await ctx.post("https://app.speechrelay.online/api/playground/token")).json()).token;
for (const sid of [process.argv[3], "0".repeat(32)]) {
  const status = await new Promise((resolve) => {
    const req = https.request({
      host: "api.speechrelay.online", path: `/v1/sessions/${sid}/stream`,
      headers: { Connection: "Upgrade", Upgrade: "websocket", "Sec-WebSocket-Version": "13",
        "Sec-WebSocket-Key": randomBytes(16).toString("base64"),
        "Sec-WebSocket-Protocol": `dicon.v1, bearer.${token}` },
    });
    req.on("upgrade", (res, socket) => { socket.destroy(); resolve({ status: 101 }); });
    req.on("response", (res) => { let b = ""; res.on("data", (d) => (b += d)); res.on("end", () => resolve({ status: res.statusCode, body: b.slice(0, 200) })); });
    req.end();
  });
  console.log(sid === process.argv[3] ? "other-principal" : "unknown", JSON.stringify(status));
}
