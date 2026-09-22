import { createRequire } from "node:module";
import { resolve } from "node:path";
import { readFile, mkdtemp, rm } from "node:fs/promises";
import { setDbForTests } from "@/db/client";
import * as schema from "@/db/schema";
import {
  users,
  accounts,
  sessions,
  organizations,
  memberships,
  apiKeys,
  contentDeletions,
} from "@/db/schema";
import * as ks from "@/lib/keystore";
import { FileKeyStore } from "@/lib/keystore/file-store";
import { POST as playground } from "@/app/api/playground/token/route";
import {
  requestAccountDeletion,
  finalizePendingAccountDeletions,
} from "@/lib/account-deletion";
const require = createRequire(resolve(process.cwd(), "package.json"));
const { Pool, Client } = require("pg");
const { drizzle } = require("drizzle-orm/node-postgres");
const options = {
  host: process.env.SR213_SOCKET,
  port: 55439,
  database: "postgres",
  user: process.env.USER,
};
let pool: any, observer: any, dir: string;
function barrier() {
  let release!: () => void;
  const wait = new Promise<void>((r) => (release = r));
  return { wait, release };
}
beforeEach(async () => {
  if (!options.host?.startsWith("/tmp/sr213-"))
    throw new Error("disposable local socket required");
  pool = new Pool({ ...options, max: 4 });
  observer = new Client(options);
  await observer.connect();
  await pool.query("DROP SCHEMA public CASCADE; CREATE SCHEMA public");
  const journal = JSON.parse(
    await readFile("drizzle/meta/_journal.json", "utf8"),
  );
  for (const entry of journal.entries) {
    const source = await readFile("drizzle/" + entry.tag + ".sql", "utf8");
    for (const sql of source.split("--> statement-breakpoint"))
      if (sql.trim()) await pool.query(sql);
  }
  const db = drizzle(pool, { schema });
  setDbForTests(db);
  await db
    .insert(users)
    .values({ id: "fixture-user", email: "fixture@example.test" });
  await db
    .insert(accounts)
    .values({
      userId: "fixture-user",
      provider: "google",
      providerAccountId: "fixture-account",
      type: "oauth",
    });
  const [org] = await db
    .insert(organizations)
    .values({ name: "Fixture", slug: "fixture" })
    .returning();
  await db
    .insert(memberships)
    .values({ userId: "fixture-user", organizationId: org.id, role: "member" });
  await db
    .insert(sessions)
    .values({
      sessionToken: "fixture-session",
      userId: "fixture-user",
      expires: new Date(Date.now() + 60000),
    });
  dir = await mkdtemp("/tmp/213-concurrency-");
  process.env.PLAYGROUND_ORIGIN = "https://play.example.test";
});
afterEach(async () => {
  vi.restoreAllMocks();
  setDbForTests(undefined);
  delete process.env.PLAYGROUND_ORIGIN;
  await pool?.end();
  await observer?.end();
  if (dir) await rm(dir, { recursive: true, force: true });
});
const play = () =>
  playground(
    new Request("https://control.example.test/api/playground/token", {
      method: "POST",
      headers: {
        origin: "https://play.example.test",
        cookie: "authjs.session-token=fixture-session",
      },
    }),
  );
it("actual handler waits on independent user lock then refuses committed deletion marker", async () => {
  const store = new FileKeyStore(dir + "/records.json");
  vi.spyOn(ks, "getKeyStore").mockResolvedValue(store);
  const put = vi.spyOn(store, "put");
  const blocker = await pool.connect();
  await blocker.query("BEGIN");
  await blocker.query(
    "SELECT id FROM users WHERE id='fixture-user' FOR UPDATE",
  );
  const response = play();
  let blocked = false;
  try {
    for (let i = 0; i < 1000; i++) {
      const result = await observer.query(
        "SELECT 1 FROM pg_stat_activity WHERE datname='postgres' AND wait_event_type='Lock' AND query ILIKE '%users%'",
      );
      if (result.rowCount) {
        blocked = true;
        break;
      }
    }
    expect(blocked).toBe(true);
    await blocker.query(
      "INSERT INTO account_deletions(user_id,requested_at) VALUES ('fixture-user',now())",
    );
    await blocker.query("COMMIT");
    expect((await response).status).toBe(409);
    expect(put).not.toHaveBeenCalled();
  } finally {
    await blocker.query("ROLLBACK");
    blocker.release();
    await response;
  }
});
it("concurrent actual issuance and deletion finalize before delayed publication, reproducing resurrection", async () => {
  const db = drizzle(pool, { schema }),
    store = new FileKeyStore(dir + "/records.json");
  vi.spyOn(ks, "getKeyStore").mockResolvedValue(store);
  const entered = barrier(),
    release = barrier();
  const put = store.put.bind(store);
  vi.spyOn(store, "put").mockImplementation(async (record) => {
    entered.release();
    await release.wait;
    await put(record);
  });
  const response = play();
  await entered.wait;
  try {
    expect((await requestAccountDeletion("fixture-user", null)).status).toBe(
      "pending",
    );
    await db.update(contentDeletions).set({ completedAt: new Date() });
    expect((await finalizePendingAccountDeletions()).finalized).toBe(1);
    expect(await db.select().from(users)).toHaveLength(0);
  } finally {
    release.release();
  }
  const result = await response;
  expect(result.status).toBe(201);
  await result.body?.cancel();
  expect(await db.select().from(apiKeys)).toHaveLength(0);
  expect((await store.list())[0].revoked_at).toBeNull();
});

it("actual handler failure keeps token out of SQL/status but raw SDK entity fields reach logs", async () => {
  const db = drizzle(pool, { schema }),
    store = new FileKeyStore(dir + "/records.json");
  vi.spyOn(ks, "getKeyStore").mockResolvedValue(store);
  const original = ks.generateToken;
  let issued: any;
  let record: any;
  vi.spyOn(ks, "generateToken").mockImplementation(() => {
    issued = original();
    return issued;
  });
  const logged = vi.spyOn(console, "error").mockImplementation(() => {});
  vi.spyOn(store, "put").mockImplementation(async (value) => {
    record = value;
    throw new Error(JSON.stringify(value));
  });
  const response = await play();
  expect(response.status).toBe(500);
  const status = await response.text();
  const rows = JSON.stringify([
    await db.select().from(apiKeys),
    await db.select().from(schema.playgroundGrants),
  ]);
  for (const value of [issued.token, issued.secret]) {
    expect(rows.includes(value)).toBe(false);
    expect(status.includes(value)).toBe(false);
    expect(JSON.stringify(logged.mock.calls).includes(value)).toBe(false);
  }
  expect(status.includes(record.digest)).toBe(false);
  expect(JSON.stringify(logged.mock.calls).includes(record.digest)).toBe(true);
});
