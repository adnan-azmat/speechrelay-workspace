// Starts a throwaway real Postgres for #217's two-connection evidence and
// keeps it running until killed. Install `embedded-postgres` in a scratch
// folder and run this from there: node start-pg.mjs <data-dir> <port>.
// TCP on 127.0.0.1 only; the socket directory is off because a scratch path
// can exceed the 107-byte Unix socket limit (workspace LESSONS).
import EmbeddedPostgres from "embedded-postgres";

const [dataDir, port] = process.argv.slice(2);
const pg = new EmbeddedPostgres({
  databaseDir: dataDir,
  port: Number(port),
  user: "evidence",
  password: "evidence",
  persistent: false,
  postgresFlags: ["-c", "unix_socket_directories=", "-c", "listen_addresses=127.0.0.1"],
});
await pg.initialise();
await pg.start();
console.log("postgres ready", port);
const stop = async () => {
  await pg.stop();
  process.exit(0);
};
process.on("SIGTERM", stop);
process.on("SIGINT", stop);
setInterval(() => {}, 1 << 30);
