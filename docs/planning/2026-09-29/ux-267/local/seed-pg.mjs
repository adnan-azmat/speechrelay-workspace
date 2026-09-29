// A throwaway real Postgres for #267's rendered review of the control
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

// A three-person conversation with overlapping speech, emitted as the worker
// emits finals: when each segment ends, so a longer overlapping reply arrives
// after a shorter one that started later.
const lines = [];
let seq = 0;
const say = (speaker, start, end, text) =>
  lines.push(JSON.stringify({ type: "transcript.final", seq: seq++, session_id: "s", request_id: "r", speaker, start_s: start, end_s: end, text }));
const script = [
  ["speaker_0", "Thanks for joining. Before we look at the numbers, can everyone hear me clearly?"],
  ["speaker_1", "Yes, loud and clear."],
  ["speaker_2", "Same here, though there is a bit of an echo on my side."],
  ["speaker_0", "Let us start with the pilot. The retention figures came in on Friday, and they are better than we expected for the first month, especially among the teams that used the shared transcripts every day."],
  ["speaker_1", "Do we know whether that holds for the smaller teams as well, or is it mostly the two large accounts pulling the average up?"],
  ["speaker_2", "It is mostly the large accounts."],
  ["unknown", "sorry, go ahead"],
  ["speaker_2", "I split it by team size last night. Below ten people the curve is flatter, but it does not fall off, which is what I was worried about."],
];
let t = 0.4;
for (let round = 0; round < 5; round++) {
  for (const [speaker, text] of script) {
    const words = text.split(" ").length;
    const end = t + words * 0.38;
    say(speaker, t, end, text);
    t = end + 0.35;
  }
}
// Two people at once: speaker_1 starts first and talks longer.
say("speaker_0", t + 1.2, t + 2.4, "Right, agreed.");
say("speaker_1", t, t + 4.1, "So the plan is to widen the pilot to the smaller teams next month.");
const longTranscript = lines.join("\n");

const rows = [
  // [id, msAgo, audio seconds, transcript, audio path?]
  ["review-long", 20 * 60 * 1000, Math.round(t + 5), longTranscript, true],
  ["review-short", 26 * 3600 * 1000, 25.4, [
    JSON.stringify({ type: "transcript.final", seq: 0, session_id: "s", request_id: "r", speaker: "speaker_0", start_s: 1.1, end_s: 3.0, text: "Testing, one, two." }),
    JSON.stringify({ type: "transcript.final", seq: 1, session_id: "s", request_id: "r", speaker: "speaker_1", start_s: 3.4, end_s: 6.2, text: "I can hear you. The words are coming through." }),
  ].join("\n"), true],
  ["review-empty", 3 * 86400 * 1000, 8, "", true],
  ["review-nothing", 4 * 86400 * 1000, 12, null, false],
];
for (let i = 0; i < 9; i++) rows.push([`review-old-${i}`, (5 + i) * 86400 * 1000, 60 + i * 17, lines.slice(0, 6).join("\n"), true]);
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
