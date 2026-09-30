// A throwaway real Postgres for #272's rendered review (copied from #270's) of the control
// dashboard: replays control's drizzle/ migrations, seeds one signed-in user
// with stored playground sessions, and keeps running until killed.
//
//   cd <scratch with embedded-postgres and pg installed>
//   node seed-pg.mjs <control-checkout> <data-dir> <port>
//
// Fixture data only: this proves rendering and interaction, not storage,
// sync or deletion on production (that is the live pass).
import EmbeddedPostgres from "embedded-postgres";
import pg from "pg";
import { readFileSync } from "node:fs";

const [control, dataDir, port] = process.argv.slice(2);
const server = new EmbeddedPostgres({
  databaseDir: dataDir,
  port: Number(port),
  user: "review",
  password: "review",
  persistent: false,
  postgresFlags: ["-c", "unix_socket_directories=", "-c", "listen_addresses=127.0.0.1"],
});
await server.initialise();
await server.start();
const db = new pg.Client({ host: "127.0.0.1", port: Number(port), user: "review", password: "review", database: "postgres" });
await db.connect();

const journal = JSON.parse(readFileSync(`${control}/drizzle/meta/_journal.json`, "utf8"));
for (const entry of journal.entries) {
  const sql = readFileSync(`${control}/drizzle/${entry.tag}.sql`, "utf8");
  for (const statement of sql.split("--> statement-breakpoint")) {
    if (statement.trim()) await db.query(statement);
  }
}

const now = Date.now();
const iso = (msAgo) => new Date(now - msAgo).toISOString();
await db.query(`insert into users (id, name, email) values ('user-review', 'Review user', 'review@example.test')`);
await db.query(`insert into accounts ("userId", type, provider, "providerAccountId") values ('user-review', 'oauth', 'github', 'review-account')`);
await db.query(`insert into sessions ("sessionToken", "userId", expires) values ('review-session-token', 'user-review', $1)`, [iso(-86400000)]);

// Stored lines as the worker writes them since #268: the finals, then one
// transcript.turn per turn, positioned by the partials' audio_end_s. HEAT4
// publishes words about every 0.64 s, so people talking at once alternate
// into short turns, which the page must group into lanes.
const lines = [];
const turns = [];
const turn = (speaker, start, end, text) => turns.push({ speaker, start, end, text });
const script = [
  ["speaker_0", 0.64, 5.12, "Thanks for joining. Before we look at the numbers, can everyone hear me clearly?"],
  ["speaker_1", 6.4, 7.04, "Yes, loud and clear."],
  ["speaker_2", 8.32, 10.24, "Same here, though there is a bit of an echo on my side."],
  ["speaker_0", 11.52, 21.76, "Let us start with the pilot. The retention figures came in on Friday, and they are better than we expected for the first month, especially among the teams that used the shared transcripts every day."],
];
for (const [s, a, b, t] of script) turn(s, a, b, t);
// Two people at once: one-word batches alternating.
let at = 23.04;
const a = "Do we know whether that holds for the smaller teams".split(" ");
const b = "It is mostly the large accounts I think".split(" ");
for (let i = 0; i < Math.max(a.length, b.length); i++) {
  if (a[i]) turn("speaker_1", at, at, a[i]);
  if (b[i]) turn("speaker_2", at, at, b[i]);
  at += 0.64;
}
turn("unknown", at + 2, at + 2, "sorry, go ahead");
turn("speaker_2", at + 4, at + 9, "I split it by team size last night. Below ten people the curve is flatter, but it does not fall off.");
const end = at + 11;
const words = {};
for (const t of turns) (words[t.speaker] ??= []).push(t.text);
let seq = 0;
for (const [speaker, parts] of Object.entries(words))
  lines.push(JSON.stringify({ type: "transcript.final", seq: seq++, session_id: "s", request_id: "r", speaker, start_s: 0, end_s: end, text: parts.join(" "), target_confidence: null }));
// Merge consecutive same-speaker turns as the worker's TurnLog does.
const merged = [];
for (const t of turns) {
  const last = merged.at(-1);
  if (last && last.speaker === t.speaker) { last.text += " " + t.text; last.end = t.end; }
  else merged.push({ ...t });
}
// Since #271 a HEAT4 turn also carries its words' own span, which precedes
// the publication positions; 0.45 s earlier here, as a fixture choice.
for (const t of merged)
  lines.push(JSON.stringify({ type: "transcript.turn", session_id: "s", request_id: "r", speaker: t.speaker, start_s: t.start, end_s: t.end, speech_start_s: Math.max(0, +(t.start - 0.45).toFixed(3)), speech_end_s: +(t.end - 0.1).toFixed(3), text: t.text }));
const heat4Old = lines.filter((line) => line.includes('"transcript.final"')).join("\n");

const rows = [
  // [id, msAgo, audio seconds, transcript, audio path?]
  ["turns-new", 20 * 60 * 1000, Math.round(end), lines.join("\n"), true],
  ["turns-old-heat4", 26 * 3600 * 1000, Math.round(end), heat4Old, true],
  // Timed turns with no stored audio: the times stay text (#272).
  ["turns-no-audio", 30 * 3600 * 1000, Math.round(end), lines.join("\n"), false],
  ["turns-old-dicon", 2 * 86400 * 1000, 25.4, [
    JSON.stringify({ type: "transcript.final", seq: 0, session_id: "s", request_id: "r", speaker: "speaker_0", start_s: 1.1, end_s: 3.0, text: "Testing, one, two." }),
    JSON.stringify({ type: "transcript.final", seq: 1, session_id: "s", request_id: "r", speaker: "speaker_1", start_s: 3.4, end_s: 6.2, text: "I can hear you. The words are coming through." }),
  ].join("\n"), true],
];
for (const [id, ago, seconds, transcript, audio] of rows) {
  await db.query(
    `insert into stored_sessions (session_id, surface, key_id, provider, provider_account_id, mode, started_at, ended_at, audio_seconds, audio_blob_path, transcript_jsonl, retention_seconds, expires_at)
     values ($1, 'playground', 'review-key', 'github', 'review-account', 'mt_asr', $2, $3, $4, $5, $6, 2592000, $7)`,
    [id, iso(ago), iso(ago - seconds * 1000), seconds, audio ? `content/v1/30d/review-key/${id}/audio.wav` : null, transcript, iso(ago - 30 * 86400000)],
  );
}
await db.end();
console.log("postgres ready", port, "sessions", rows.length);
const stop = async () => {
  await server.stop();
  process.exit(0);
};
process.on("SIGTERM", stop);
process.on("SIGINT", stop);
setInterval(() => {}, 1 << 30);
