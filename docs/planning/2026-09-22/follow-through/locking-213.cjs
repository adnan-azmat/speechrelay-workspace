const {createRequire} = require('node:module');
const {resolve} = require('node:path');
const requireControl = createRequire(resolve('speechrelay-control/package.json'));
const {Client} = requireControl('pg');
const assert = require('node:assert/strict');
// Disposable local PostgreSQL only. Caller supplies a Unix socket directory.
const options = {host: process.argv[2], port: 55439, database:'postgres', user:process.env.USER};
(async () => {
 const a = new Client(options), b = new Client(options), observer = new Client(options);
 await Promise.all([a.connect(), b.connect(), observer.connect()]);
 try {
  await a.query('CREATE TABLE fixture_users (id text primary key); CREATE TABLE fixture_markers (user_id text primary key); INSERT INTO fixture_users VALUES ($$fixture$$)');
  const pid = (await b.query('select pg_backend_pid() pid')).rows[0].pid;
  // Marker first: issuer really blocks at FOR UPDATE, then sees committed marker.
  await a.query('BEGIN'); await a.query("SELECT id FROM fixture_users WHERE id='fixture' FOR UPDATE");
  await a.query("INSERT INTO fixture_markers VALUES ('fixture')");
  await b.query('BEGIN');
  const waiting = b.query("SELECT id FROM fixture_users WHERE id='fixture' FOR UPDATE");
  let blocked = false;
  for (let i=0; i<1000; i++) {
   const row = (await observer.query('select wait_event_type from pg_stat_activity where pid=$1',[pid])).rows[0];
   if(row.wait_event_type==='Lock'){blocked=true;break;}
  }
  assert.equal(blocked,true); await a.query('COMMIT'); await waiting;
  assert.equal((await b.query("SELECT user_id FROM fixture_markers WHERE user_id='fixture'")).rowCount,1);
  await b.query('COMMIT');
  // After finalization, locking a missing user is not an existence check.
  await a.query("DELETE FROM fixture_users WHERE id='fixture'");
  await b.query('BEGIN');
  assert.equal((await b.query("SELECT id FROM fixture_users WHERE id='fixture' FOR UPDATE")).rowCount,0);
  await b.query('ROLLBACK');
  console.log('PASS: two independent connections block at user lock, see committed marker; absent user returns zero rows');
 } finally {await Promise.all([a.end(),b.end(),observer.end()]);}
})().catch(error=>{console.error(error.name + ': ' + error.message);process.exitCode=1});
