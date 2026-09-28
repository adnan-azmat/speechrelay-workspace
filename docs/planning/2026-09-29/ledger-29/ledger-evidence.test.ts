// #29: playground issuance on a real Postgres through the real `pg` driver.
// Two token requests at once for one non-exempt identity must serialise, and
// must never reserve past the lifetime allowance or the daily grant limit.
// PGlite runs one connection at a time, so it cannot show this.
//
// Built on the #217 harness (workspace docs/planning/2026-09-28/pg-217/). Not
// part of control's suite (its fast tier forbids real servers). Copy into
// speechrelay-control/tests/ as an untracked file, start Postgres with
// start-pg.mjs, and run there:
//   PG_EVIDENCE_URL=postgresql://evidence:evidence@127.0.0.1:55432/postgres \
//   EVIDENCE_OUT=<file> pnpm exec vitest run tests/ledger-evidence.test.ts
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
  memberships,
  organizations,
  playgroundGrants,
  sessions,
  users,
} from "@/db/schema";
import * as keyStore from "@/lib/keystore";
import { FileKeyStore } from "@/lib/keystore/file-store";

const ADMIN_URL = process.env.PG_EVIDENCE_URL!;
const OUT = process.env.EVIDENCE_OUT!;
const pools: pg.Pool[] = [];

afterEach(async () => {
  vi.restoreAllMocks();
  hook = null;
  afterRead = null;
  setDbForTests(undefined);
  await Promise.all(pools.splice(0).map((pool) => pool.end()));
});

const record = (scenario: string, facts: Record<string, unknown>) =>
  appendFile(OUT, JSON.stringify({ scenario, ...facts }) + "\n");

// A driver-level COMMIT proxy: every pooled connection is a pg.Client, and
// drizzle's node-postgres session ends a transaction with query("commit").
type Action = "send" | "lose-ack";
let hook: ((client: pg.Client) => Promise<Action>) | null = null;
// Runs after a statement whose text matches has returned its rows, before the
// caller sees them: a transaction can be held right after a read.
let afterRead: { match: RegExp; hold: () => Promise<void> } | null = null;
const realQuery = pg.Client.prototype.query;
pg.Client.prototype.query = function (this: pg.Client, ...args: unknown[]) {
  const query = args[0] as string | { text?: string };
  const text = (typeof query === "string" ? query : (query?.text ?? ""))
    .trim()
    .toLowerCase();
  const run = () =>
    (realQuery as (...a: unknown[]) => Promise<unknown>).apply(this, args);
  const read = afterRead;
  if (read && read.match.test(text)) {
    return (async () => {
      const result = await run();
      await read.hold();
      return result;
    })();
  }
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

/** The grants issued for u1's identity, and what they reserve. */
async function grants(db: Awaited<ReturnType<typeof realDb>>["db"]) {
  const rows = await db.select().from(playgroundGrants);
  return {
    issued: rows.length,
    notReleased: rows.filter((r) => r.state !== "released").length,
    reservedSeconds: rows.reduce((sum, r) => sum + (r.quotaAudioSeconds ?? 0), 0),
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

function gate() {
  let open!: () => void;
  const opened = new Promise<void>((r) => (open = r));
  return { open, opened };
}


// The race a lock must prevent: both requests read the identity's grants
// before either writes. The first request is held right after reading them in
// reconcileLedger, before its ledger upsert (which itself locks the row, so a
// later hold point hides the race), until the second has finished or is seen
// waiting on a lock; pg_stat_activity says which lock.
async function concurrentPair(pool: pg.Pool) {
  const firstRead = gate();
  const release = gate();
  let reads = 0;
  afterRead = {
    match: /^select "[^(]* from "playground_grants" where/,
    hold: async () => {
      if (++reads !== 1) return;
      firstRead.open();
      await release.opened;
    },
  };
  const first = POST(tokenRequest());
  await firstRead.opened;
  let secondDone = false;
  const second = POST(tokenRequest()).finally(() => (secondDone = true));
  // Either the second request blocks on a lock, or (with no lock) it finishes.
  let waiting: unknown[] = [];
  for (let i = 0; i < 400 && !secondDone && waiting.length === 0; i++) {
    const { rows } = await pool.query(
      `select wait_event_type, wait_event, left(query, 90) as query
         from pg_stat_activity
        where datname = current_database() and wait_event_type = 'Lock'`,
    );
    waiting = rows;
    if (!rows.length) await new Promise((r) => setTimeout(r, 25));
  }
  const secondFinishedWhileFirstHeld = secondDone;
  release.open();
  const responses = await Promise.all([first, second]);
  afterRead = null;
  const bodies = await Promise.all(
    responses.map(async (r) => {
      const body = (await r!.json()) as { token?: string; error?: { code?: string } };
      return { status: r!.status, token: typeof body.token === "string", error: body.error?.code ?? null };
    }),
  );
  return { waiting, secondFinishedWhileFirstHeld, bodies };
}

describe("#29 on a real Postgres", () => {
  // Each scenario starts after one earlier grant, so the ledger row and the
  // playground project already exist, as for any returning user; a first-ever
  // request would also serialise on inserting them, which hides the race.
  it("lifetime: two requests at once with room for one more grant issue exactly one", async () => {
    process.env.PLAYGROUND_AUDIO_SECONDS = "300";
    process.env.PLAYGROUND_LIFETIME_AUDIO_SECONDS = "600";
    process.env.PLAYGROUND_GRANTS_PER_DAY = "5";
    const { db, pool, version } = await realDb();
    await fileStore();
    captureOutput();
    const earlier = await POST(tokenRequest());
    const pair = await concurrentPair(pool);
    const after = await grants(db);
    await record("lifetime_pair", { version, earlier: earlier!.status, ...pair, ...after });
    expect(earlier!.status).toBe(201);
    expect(pair.secondFinishedWhileFirstHeld).toBe(false);
    expect(pair.waiting).toHaveLength(1);
    expect(pair.bodies.map((b) => b.status).sort()).toEqual([201, 403]);
    expect(pair.bodies.map((b) => b.error).sort()).toEqual([null, "playground_lifetime_exhausted"]);
    expect(after).toEqual({ issued: 2, notReleased: 2, reservedSeconds: 600 });
  });

  it("daily: two requests at once with one grant left today issue exactly one", async () => {
    process.env.PLAYGROUND_AUDIO_SECONDS = "300";
    process.env.PLAYGROUND_LIFETIME_AUDIO_SECONDS = "3600";
    process.env.PLAYGROUND_GRANTS_PER_DAY = "2";
    const { db, pool, version } = await realDb();
    await fileStore();
    captureOutput();
    const earlier = await POST(tokenRequest());
    const pair = await concurrentPair(pool);
    const after = await grants(db);
    await record("daily_pair", { version, earlier: earlier!.status, ...pair, ...after });
    expect(earlier!.status).toBe(201);
    expect(pair.secondFinishedWhileFirstHeld).toBe(false);
    expect(pair.waiting).toHaveLength(1);
    expect(pair.bodies.map((b) => b.status).sort()).toEqual([201, 429]);
    expect(pair.bodies.map((b) => b.error).sort()).toEqual([null, "playground_grant_limit"]);
    expect(after).toEqual({ issued: 2, notReleased: 2, reservedSeconds: 600 });
  });
});
