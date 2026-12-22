// A throwaway real Postgres for the #327-#329 rendered review of the control
// dashboard (after play-272's seed-pg.mjs): replays control's drizzle/
// migrations and seeds one signed-in user shaped like the exempt test user:
// an organization with Default and the internal Playground project, 40
// ended playground grants and one active one, and two stored recordings.
//
//   cd <scratch with embedded-postgres and pg installed>
//   node seed-pg.mjs <control-checkout> <data-dir> <port> <keys.json>
//
// Fixture data only: this proves rendering and keyboard behaviour, not
// production (that is the live pass).
import EmbeddedPostgres from "embedded-postgres";
import pg from "pg";
import { readFileSync, writeFileSync } from "node:fs";

const [control, dataDir, port, keysPath] = process.argv.slice(2);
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
  for (const statement of sql.split("--> statement-breakpoint")) if (statement.trim()) await db.query(statement);
}

const now = Date.now();
const iso = (msAgo) => new Date(now - msAgo).toISOString();
await db.query(`insert into users (id, name, email) values ('user-review', 'Review user', 'review@example.test')`);
await db.query(`insert into accounts ("userId", type, provider, "providerAccountId") values ('user-review', 'oauth', 'github', 'review-account')`);
await db.query(`insert into sessions ("sessionToken", "userId", expires) values ('review-session-token', 'user-review', $1)`, [iso(-86400000)]);
const org = (await db.query(`insert into organizations (name, slug) values ('Personal', 'review') returning id`)).rows[0].id;
await db.query(`insert into memberships (organization_id, user_id, role) values ($1, 'user-review', 'owner')`, [org]);
const def = (await db.query(`insert into projects (organization_id, name, slug) values ($1, 'Default', 'default') returning id`, [org])).rows[0].id;
const play = (await db.query(`insert into projects (organization_id, name, slug) values ($1, 'Playground', 'playground') returning id`, [org])).rows[0].id;

// The worker's timestamp shape (keystore invariant 1).
const stamp = (msAgo) => new Date(now - msAgo).toISOString().replace("Z", "000+00:00");
const scopes = "asr,mode_mt,speakers_8,store_content,surface_playground";
const records = [];
for (let i = 0; i < 40; i++)
  records.push({ key_id: `ended${String(i).padStart(11, "0")}`, label: "playground", created_at: stamp((i + 2) * 3600e3), revoked_at: null, last_used_at: null, quota_audio_seconds: null, consumed_audio_seconds: 30 + i * 17.3, expires_at: stamp((i + 1) * 3600e3), scopes: i % 3 ? scopes : scopes.replace("speakers_8", "speakers_2"), project_id: play, salt: "00", digest: "11" });
records.push({ key_id: "activekey0000000", label: "playground", created_at: stamp(60e3), revoked_at: null, last_used_at: null, quota_audio_seconds: null, consumed_audio_seconds: 12.4, expires_at: stamp(-3600e3), scopes, project_id: play, salt: "00", digest: "11" });
writeFileSync(keysPath, JSON.stringify(records));

for (const [id, ago, seconds] of [["rec-new", 20 * 60e3, 74], ["rec-old", 26 * 3600e3, 581]]) {
  const lines = [JSON.stringify({ type: "transcript.final", seq: 0, session_id: id, request_id: "r", speaker: "speaker_0", start_s: 0.5, end_s: 4, text: "A short fixture transcript." })].join("\n");
  await db.query(
    `insert into stored_sessions (session_id, surface, key_id, provider, provider_account_id, mode, started_at, ended_at, audio_seconds, audio_blob_path, transcript_jsonl, retention_seconds, expires_at)
     values ($1, 'playground', 'activekey0000000', 'github', 'review-account', 'mt_asr', $2, $3, $4, $5, $6, 2592000, $7)`,
    [id, iso(ago), iso(ago - seconds * 1000), seconds, `content/v1/30d/k/${id}/audio.wav`, lines, iso(ago - 30 * 86400e3)],
  );
}
await db.end();
console.log("postgres ready", port, { org, def, play, keys: records.length });
const stop = async () => { await server.stop(); process.exit(0); };
process.on("SIGTERM", stop);
process.on("SIGINT", stop);
setInterval(() => {}, 1 << 30);
