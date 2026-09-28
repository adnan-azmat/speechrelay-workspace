// #217: the fence on a real Postgres through the real `pg` driver, the two
// things PGlite cannot show: a COMMIT the server refuses or whose
// acknowledgement is lost, and two sessions serialising on the user lock.
//
// Not part of control's suite (its fast tier forbids real servers). Copy into
// speechrelay-control/tests/ as an untracked file, start Postgres with
// start-pg.mjs, and run there:
//   PG_EVIDENCE_URL=postgresql://evidence:evidence@127.0.0.1:55432/postgres \
//   EVIDENCE_OUT=<file> pnpm exec vitest run tests/pg-evidence.test.ts
// Each scenario gets a fresh database with every migration applied.
import { appendFile, mkdtemp, readFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { drizzle } from "drizzle-orm/node-postgres";
import pg from "pg";
import { afterEach, describe, expect, it, vi } from "vitest";
import { POST } from "@/app/api/playground/token/route";
import { setDbForTests } from "@/db/client";
import * as schema from "@/db/schema";
import {
  accounts,
  apiKeys,
  keyProjections,
  memberships,
  organizations,
  playgroundGrants,
  sessions,
  users,
} from "@/db/schema";
import { requestAccountDeletion } from "@/lib/account-deletion";
import { repairKeyProjections } from "@/lib/key-projections";
import * as keyStore from "@/lib/keystore";
import { FileKeyStore } from "@/lib/keystore/file-store";

const ADMIN_URL = process.env.PG_EVIDENCE_URL!;
const OUT = process.env.EVIDENCE_OUT!;
const pools: pg.Pool[] = [];

afterEach(async () => {
  vi.restoreAllMocks();
  hook = null;
  setDbForTests(undefined);
  await Promise.all(pools.splice(0).map((pool) => pool.end()));
});

const record = (scenario: string, facts: Record<string, unknown>) =>
  appendFile(OUT, JSON.stringify({ scenario, ...facts }) + "\n");

// A driver-level COMMIT proxy: every pooled connection is a pg.Client, and
// drizzle's node-postgres session ends a transaction with query("commit").
type Action = "send" | "lose-ack";
let hook: ((client: pg.Client) => Promise<Action>) | null = null;
const realQuery = pg.Client.prototype.query;
pg.Client.prototype.query = function (this: pg.Client, ...args: unknown[]) {
  const query = args[0] as string | { text?: string };
  const text = (typeof query === "string" ? query : (query?.text ?? ""))
    .trim()
    .toLowerCase();
  const run = () =>
    (realQuery as (...a: unknown[]) => Promise<unknown>).apply(this, args);
  if (text !== "commit" || !hook) return run();
  const current = hook;
  return (async () => {
    const action = await current(this);
    const result = await run();
    // The server has committed; the caller hears only that the link died.
    if (action === "lose-ack")
      throw new Error("Connection terminated unexpectedly");
    return result;
  })();
} as typeof pg.Client.prototype.query;

let databases = 0;
async function realDb() {
  const name = `ev_${process.pid}_${++databases}`;
  const admin = new pg.Client({ connectionString: ADMIN_URL });
  await admin.connect();
  await admin.query(`create database ${name}`);
  await admin.end();
  const url = new URL(ADMIN_URL);
  url.pathname = `/${name}`;
  const pool = new pg.Pool({ connectionString: url.toString(), max: 10 });
  pools.push(pool);
  const journal = JSON.parse(
    await readFile(resolve("drizzle/meta/_journal.json"), "utf8"),
  ) as { entries: Array<{ tag: string }> };
  for (const entry of journal.entries) {
    const sql = await readFile(resolve("drizzle", `${entry.tag}.sql`), "utf8");
    for (const statement of sql.split("--> statement-breakpoint")) {
      if (statement.trim()) await pool.query(statement);
    }
  }
  const db = drizzle(pool, { schema });
  setDbForTests(db);
  await db.insert(users).values({ id: "u1", email: "one@example.test" });
  await db.insert(accounts).values({
    userId: "u1",
    type: "oauth",
    provider: "google",
    providerAccountId: "google-u1",
  });
  const [org] = await db
    .insert(organizations)
    .values({ name: "One", slug: "one" })
    .returning();
  await db
    .insert(memberships)
    .values({ organizationId: org!.id, userId: "u1", role: "owner" });
  await db.insert(sessions).values({
    sessionToken: "live",
    userId: "u1",
    expires: new Date(Date.now() + 60 * 60_000),
  });
  process.env.PLAYGROUND_ORIGIN = "https://play.speechrelay.online";
  const version = (await pool.query("show server_version")).rows[0]
    .server_version as string;
  return { db, pool, version };
}

async function fileStore() {
  const path = join(await mkdtemp(join(tmpdir(), "srk-pg-")), "keys.json");
  const store = new FileKeyStore(path);
  vi.spyOn(keyStore, "getKeyStore").mockResolvedValue(store);
  const stored = async () =>
    (JSON.parse(await readFile(path, "utf8").catch(() => "[]")) as Array<{
      revoked_at: string | null;
    }>).map((row) => (row.revoked_at === null ? "live" : "revoked"));
  return { store, stored };
}

const tokenRequest = () =>
  new Request("https://control.example/api/playground/token", {
    method: "POST",
    headers: {
      origin: "https://play.speechrelay.online",
      cookie: "authjs.session-token=live",
    },
  });

async function state(db: Awaited<ReturnType<typeof realDb>>["db"]) {
  return {
    projection: (await db.select().from(keyProjections)).map((r) => r.state),
    grants: (await db.select().from(playgroundGrants)).map((r) => r.state),
    apiKeysRevoked: (await db.select().from(apiKeys)).map(
      (r) => r.revokedAt !== null,
    ),
  };
}

/** Everything the route printed, objects serialized, for the no-secret check. */
function captureOutput() {
  const spies = (["error", "info", "warn", "log"] as const).map((level) =>
    vi.spyOn(console, level).mockImplementation(() => {}),
  );
  return () =>
    spies
      .flatMap((spy) => spy.mock.calls.flat())
      .map((value) => (typeof value === "string" ? value : JSON.stringify(value)))
      .join("\n");
}

/** A backend of this database waiting on a lock, seen from its own connection. */
async function waitingOnLock(pool: pg.Pool) {
  for (let i = 0; i < 200; i++) {
    const { rows } = await pool.query(
      `select pid, wait_event_type, wait_event, left(query, 60) as query
         from pg_stat_activity
        where datname = current_database() and wait_event_type = 'Lock'`,
    );
    if (rows.length > 0) return rows;
    await new Promise((r) => setTimeout(r, 25));
  }
  return [];
}

function gate() {
  let open!: () => void;
  const opened = new Promise<void>((r) => (open = r));
  return { open, opened };
}

describe("#217 on a real Postgres", () => {
  it("the server refuses the first COMMIT: nothing is created or kept", async () => {
    const { db, pool, version } = await realDb();
    const { stored } = await fileStore();
    // A deferred constraint trigger fails at COMMIT, so the server itself
    // rejects the COMMIT and rolls the transaction back.
    await pool.query(`
      create function refuse_commit() returns trigger language plpgsql as
        $$ begin raise exception 'refused at commit' using errcode = '40001'; end $$;
      create constraint trigger refuse_commit after insert on key_projections
        deferrable initially deferred for each row execute function refuse_commit();`);
    const output = captureOutput();
    const response = await POST(tokenRequest());
    const body = await response!.text();
    await pool.query("drop trigger refuse_commit on key_projections");
    const facts = { status: response!.status, store: await stored(), ...(await state(db)) };
    const printed = body + output();
    await record("commit_refused_by_server", {
      version,
      ...facts,
      secretInOutput: printed.includes("srk_"),
    });
    expect(facts).toEqual({
      status: 500,
      store: [],
      projection: [],
      grants: [],
      apiKeysRevoked: [],
    });
    expect(printed).not.toContain("srk_");
  });

  it("the first COMMIT's acknowledgement is lost: never published, revoked by the repair", async () => {
    const { db, version } = await realDb();
    const { store, stored } = await fileStore();
    const create = vi.spyOn(store, "createOnce");
    let commits = 0;
    hook = async () => (++commits === 1 ? "lose-ack" : "send");
    const output = captureOutput();
    const response = await POST(tokenRequest());
    const body = await response!.text();
    hook = null;
    const after = { status: response!.status, store: await stored(), ...(await state(db)) };
    const repair = await repairKeyProjections(new Date(Date.now() + 16 * 60_000));
    const repaired = { store: await stored(), ...(await state(db)) };
    const printed = body + output();
    await record("commit_ack_lost", {
      version,
      after,
      createCalls: create.mock.calls.length,
      repair,
      repaired,
      secretInOutput: printed.includes("srk_"),
    });
    expect(after).toEqual({
      status: 500,
      store: [],
      projection: ["prepared"],
      grants: ["pending"],
      apiKeysRevoked: [false],
    });
    expect(create).not.toHaveBeenCalled();
    expect(repair).toMatchObject({ abandoned: 1, revoked: 1, failed: 0 });
    // A revocation-only row: nothing that could authenticate.
    expect(repaired).toEqual({
      store: ["revoked"],
      projection: ["revoked"],
      grants: ["pending"],
      apiKeysRevoked: [true],
    });
    expect(printed).not.toContain("srk_");
  });

  it("deletion holds the user lock: the activation waits, then refuses", async () => {
    const { db, pool, version } = await realDb();
    const { store, stored } = await fileStore();
    const deletionAtCommit = gate();
    const release = gate();
    let deletion: Promise<unknown> | undefined;
    const create = store.createOnce.bind(store);
    vi.spyOn(store, "createOnce").mockImplementation(async (key) => {
      const created = await create(key);
      // The deletion's transaction is the next COMMIT: hold it open.
      hook = async () => {
        hook = null;
        deletionAtCommit.open();
        await release.opened;
        return "send";
      };
      deletion = requestAccountDeletion("u1", null);
      await deletionAtCommit.opened;
      return created;
    });
    const output = captureOutput();
    const route = POST(tokenRequest());
    await deletionAtCommit.opened;
    const waiting = await waitingOnLock(pool);
    release.open();
    const response = await route;
    const deleted = await deletion;
    const facts = { status: response!.status, store: await stored(), ...(await state(db)) };
    await record("deletion_first", {
      version,
      waiting,
      deleted,
      logged: output(),
      ...facts,
    });
    expect(waiting).toHaveLength(1);
    expect(waiting[0].query).toMatch(/for update/i);
    expect(facts).toMatchObject({
      status: 500,
      store: ["revoked"],
      projection: ["revoked"],
    });
    expect(facts.grants).not.toContain("active");
  });

  it("activation holds the user lock: the deletion waits, then revokes the key", async () => {
    const { db, pool, version } = await realDb();
    const { store, stored } = await fileStore();
    const activationAtCommit = gate();
    const release = gate();
    const create = store.createOnce.bind(store);
    vi.spyOn(store, "createOnce").mockImplementation(async (key) => {
      const created = await create(key);
      // The activation's transaction is the route's next COMMIT.
      hook = async () => {
        hook = null;
        activationAtCommit.open();
        await release.opened;
        return "send";
      };
      return created;
    });
    captureOutput();
    const route = POST(tokenRequest());
    await activationAtCommit.opened;
    const deletion = requestAccountDeletion("u1", null);
    const waiting = await waitingOnLock(pool);
    release.open();
    const response = await route;
    const body = (await response!.json()) as { token?: string };
    const deleted = await deletion;
    const facts = { status: response!.status, store: await stored(), ...(await state(db)) };
    await record("activation_first", {
      version,
      waiting,
      deleted,
      tokenReturned: typeof body.token === "string",
      ...facts,
    });
    expect(waiting).toHaveLength(1);
    expect(waiting[0].query).toMatch(/for update/i);
    // The token was returned before the deletion ran; the deletion then won.
    expect(facts).toMatchObject({
      status: 201,
      store: ["revoked"],
      projection: ["revoked"],
      apiKeysRevoked: [true],
    });
  });
});
