// #286: rate-limit decisions on a real Postgres through the real `pg` driver.
// Concurrent calls for one bucket and address must admit only the slots left;
// other addresses and buckets must not wait on them. PGlite runs one
// connection at a time, so it cannot show this.
//
// Built on the #29 harness (../../2026-09-29/ledger-29/). Not part of
// control's suite (its fast tier forbids real servers). Copy into
// speechrelay-control/tests/ as an untracked file, start Postgres with
// start-pg.mjs, and run there:
//   PG_EVIDENCE_URL=postgresql://evidence:evidence@127.0.0.1:55432/postgres \
//   EVIDENCE_OUT=<file> pnpm exec vitest run tests/rate-limit-evidence.test.ts
// Each scenario gets a fresh database with every migration applied.
import { appendFile, readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { drizzle } from "drizzle-orm/node-postgres";
import pg from "pg";
import { afterEach, describe, expect, it } from "vitest";
import { setDbForTests } from "@/db/client";
import * as schema from "@/db/schema";
import { takeRateLimit } from "@/lib/rate-limit";

const ADMIN_URL = process.env.PG_EVIDENCE_URL!;
const OUT = process.env.EVIDENCE_OUT!;
const pools: pg.Pool[] = [];

afterEach(async () => {
  afterCount = null;
  setDbForTests(undefined);
  await Promise.all(pools.splice(0).map((pool) => pool.end()));
});

const record = (scenario: string, facts: Record<string, unknown>) =>
  appendFile(OUT, JSON.stringify({ scenario, ...facts }) + "\n");

// Runs after the limiter's count read has returned its row, before the caller
// sees it: the deciding read is done and the insert has not happened.
let afterCount: (() => Promise<void>) | null = null;
const realQuery = pg.Client.prototype.query;
pg.Client.prototype.query = function (this: pg.Client, ...args: unknown[]) {
  const query = args[0] as string | { text?: string };
  const text = (typeof query === "string" ? query : (query?.text ?? ""))
    .trim()
    .toLowerCase();
  const run = () =>
    (realQuery as (...a: unknown[]) => Promise<unknown>).apply(this, args);
  const hold = afterCount;
  if (hold && /^select count\(\*\).*from "rate_limit_hits"/s.test(text)) {
    return (async () => {
      const result = await run();
      await hold();
      return result;
    })();
  }
  return run();
} as typeof pg.Client.prototype.query;

let databases = 0;
async function realDb() {
  const name = `rl_${process.pid}_${++databases}`;
  const admin = new pg.Client({ connectionString: ADMIN_URL });
  await admin.connect();
  await admin.query(`create database ${name}`);
  await admin.end();
  const url = new URL(ADMIN_URL);
  url.pathname = `/${name}`;
  const pool = new pg.Pool({ connectionString: url.toString(), max: 20 });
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
  setDbForTests(drizzle(pool, { schema }));
  const version = (await pool.query("show server_version")).rows[0]
    .server_version as string;
  const hits = async () =>
    Number((await pool.query("select count(*) from rate_limit_hits")).rows[0].count);
  // What a blocked request waits on, seen from a separate connection.
  const waits = async () =>
    (
      await pool.query(
        `select wait_event_type, wait_event, left(query, 60) as query
           from pg_stat_activity
          where datname = current_database() and state = 'active'
            and wait_event_type = 'Lock'`,
      )
    ).rows;
  return { version, hits, waits };
}

const settle = (ms: number) => new Promise((done) => setTimeout(done, ms));

// Holds the first request after its deciding read and starts the second. The
// second either finishes while the first is held (no serialization) or waits.
async function race(
  first: () => Promise<{ allowed: boolean }>,
  second: () => Promise<{ allowed: boolean }>,
  waits: () => Promise<unknown[]>,
) {
  let release!: () => void;
  const released = new Promise<void>((done) => (release = done));
  let reached!: () => void;
  const held = new Promise<void>((done) => (reached = done));
  afterCount = async () => {
    afterCount = null; // hold only the first request's read
    reached();
    await released;
  };
  const firstResult = first();
  await held;
  let secondFinished = false;
  const secondResult = second().then((result) => {
    secondFinished = true;
    return result;
  });
  await settle(1500);
  const secondFinishedWhileFirstHeld = secondFinished;
  const waitsWhileHeld = await waits();
  release();
  return {
    first: (await firstResult).allowed,
    second: (await secondResult).allowed,
    secondFinishedWhileFirstHeld,
    waitsWhileHeld,
  };
}

describe("rate limit on a real Postgres", () => {
  it("final slot: two calls for the last waitlist slot admit one", async () => {
    const { version, hits, waits } = await realDb();
    for (let index = 0; index < 4; index += 1) {
      expect((await takeRateLimit("waitlist", "203.0.113.10")).allowed).toBe(
        true,
      );
    }
    const call = () => takeRateLimit("waitlist", "203.0.113.10");
    const outcome = await race(call, call, waits);
    const stored = await hits();
    await record("final-slot", { version, ...outcome, stored, limit: 5 });
    expect([outcome.first, outcome.second].filter(Boolean)).toHaveLength(1);
    expect(stored).toBe(5);
    expect(outcome.secondFinishedWhileFirstHeld).toBe(false);
  });

  it("zero existing hits: twelve concurrent calls admit exactly five", async () => {
    const { version, hits } = await realDb();
    // Every deciding read waits 300 ms before its insert, so without
    // serialization all twelve read an empty table.
    afterCount = () => settle(300);
    const results = await Promise.all(
      Array.from({ length: 12 }, () =>
        takeRateLimit("waitlist", "203.0.113.20"),
      ),
    );
    const allowed = results.filter((result) => result.allowed).length;
    const stored = await hits();
    await record("zero-hits", { version, calls: 12, allowed, stored, limit: 5 });
    expect(allowed).toBe(5);
    expect(stored).toBe(5);
  });

  it("another address does not wait on a held decision", async () => {
    const { version, waits } = await realDb();
    const outcome = await race(
      () => takeRateLimit("waitlist", "203.0.113.30"),
      () => takeRateLimit("waitlist", "203.0.113.31"),
      waits,
    );
    await record("other-address", { version, ...outcome });
    expect(outcome).toMatchObject({ first: true, second: true });
    expect(outcome.secondFinishedWhileFirstHeld).toBe(true);
  });

  it("another bucket for the same address does not wait", async () => {
    const { version, waits } = await realDb();
    const outcome = await race(
      () => takeRateLimit("waitlist", "203.0.113.40"),
      () => takeRateLimit("playground_attempts", "203.0.113.40"),
      waits,
    );
    await record("other-bucket", { version, ...outcome });
    expect(outcome).toMatchObject({ first: true, second: true });
    expect(outcome.secondFinishedWhileFirstHeld).toBe(true);
  });
});
