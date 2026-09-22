import { createRequire } from "node:module";
import { resolve } from "node:path";
import { TableKeyStore } from "@/lib/keystore/table-store";
import { describeError } from "@/lib/errors";
const require = createRequire(resolve(process.cwd(), "package.json"));
const { TableClient } = require("@azure/data-tables");
const { createHttpHeaders } = require("@azure/core-rest-pipeline");
const record = {
  key_id: "aaaaaaaaaaaaaaaa",
  label: "fixture-person",
  created_at: "2026-09-22T00:00:00.000000+00:00",
  revoked_at: null,
  last_used_at: null,
  quota_audio_seconds: 60,
  consumed_audio_seconds: 7,
  expires_at: null,
  scopes: "asr",
  project_id: "fixture-project",
  salt: "00".repeat(16),
  digest: "11".repeat(32),
};
function transport(steps: any[]) {
  const calls: any[] = [];
  const client = new TableClient("https://offline.invalid", "fixture", {
    httpClient: {
      async sendRequest(request: any) {
        calls.push({
          method: request.method,
          url: request.url,
          body: request.body,
        });
        const step = steps.shift();
        if (!step) throw new Error("unexpected transport request");
        return {
          request,
          status: step.status,
          headers: createHttpHeaders({
            "content-type": "application/json",
            ...step.headers,
          }),
          bodyAsText: JSON.stringify(step.body ?? {}),
        };
      },
    },
    retryOptions: { maxRetries: 1, retryDelayInMs: 1, maxRetryDelayInMs: 1 },
  });
  return { client, calls, store: new TableKeyStore(client) };
}
const unavailable = {
  status: 503,
  body: {
    "odata.error": {
      code: "ServerBusy",
      message: { lang: "en-US", value: "fixture unavailable" },
    },
  },
};
const conflict = {
  status: 409,
  body: {
    "odata.error": {
      code: "EntityAlreadyExists",
      message: { lang: "en-US", value: "fixture conflict" },
    },
  },
};
it("actual application put retries Replace; revocation retries Merge with the installed SDK", async () => {
  const s = transport([
    unavailable,
    { status: 204 },
    unavailable,
    { status: 204 },
  ]);
  await s.store.put(record);
  await s.store.revoke(record.key_id, record.created_at);
  expect(s.calls.map((c) => c.method)).toEqual([
    "PUT",
    "PUT",
    "PATCH",
    "PATCH",
  ]);
  expect(s.calls[0].body).toBe(s.calls[1].body);
  expect(s.calls[2].body).toBe(s.calls[3].body);
  expect(JSON.parse(s.calls[2].body)).not.toHaveProperty(
    "consumed_audio_seconds",
  );
});
it("actual application adapter propagates 409 and exhausted 503, without classifying outcome", async () => {
  for (const steps of [[conflict], [unavailable, unavailable]]) {
    const s = transport([...steps]);
    let caught: any;
    try {
      await s.store.put(record);
    } catch (e) {
      caught = e;
    }
    expect(caught.statusCode).toBe(steps[0].status);
    expect(s.calls).toHaveLength(steps.length);
  }
});
it("installed SDK create retries a possibly successful write and then surfaces conflict", async () => {
  const s = transport([unavailable, conflict]);
  await expect(
    s.client.createEntity({
      partitionKey: "apikey",
      rowKey: record.key_id,
      ...record,
    }),
  ).rejects.toMatchObject({ statusCode: 409 });
  expect(s.calls.map((c) => c.method)).toEqual(["POST", "POST"]);
  expect(s.calls[0].body).toBe(s.calls[1].body);
  // Transport 503 represents a potentially committed write, not proof of Azure commit.
});
it("actual list rejects after a partial page; no partial inventory is returned", async () => {
  const s = transport([
    {
      status: 200,
      body: {
        value: [{ PartitionKey: "apikey", RowKey: record.key_id, ...record }],
      },
      headers: {
        "x-ms-continuation-NextPartitionKey": "apikey",
        "x-ms-continuation-NextRowKey": "next",
      },
    },
    unavailable,
    unavailable,
  ]);
  await expect(s.store.list()).rejects.toMatchObject({ statusCode: 503 });
  expect(s.calls).toHaveLength(3);
  expect(s.calls[1].url).toContain("NextRowKey=next");
});
it("actual list accepts malformed records and cannot prove snapshot completeness", async () => {
  const s = transport([
    {
      status: 200,
      body: {
        value: [
          {
            PartitionKey: "apikey",
            RowKey: "partial",
            revoked_at: record.created_at,
          },
        ],
      },
    },
  ]);
  const records = await s.store.list();
  expect(records).toHaveLength(1);
  expect(records[0].key_id).toBeUndefined();
  expect(records[0].digest).toBeUndefined();
});
it("SDK and SQL diagnostic boundaries: current redactor drops params/tokens but not entity metadata", () => {
  const fakeToken = "srk_" + "a".repeat(16) + "_" + "b".repeat(32);
  const sql = describeError(
    new Error("Failed query\nparams: " + JSON.stringify(record) + fakeToken),
  );
  expect(sql.message).toBe("Failed query");
  expect(describeError(new Error(fakeToken)).message).toBe("[redacted]");
  // Reproduce the gap without emitting the fixture data in test output.
  const raw = describeError(new Error(JSON.stringify(record))).message;
  expect(raw.includes(record.label)).toBe(true);
  expect(raw.includes(record.digest)).toBe(true);
});
it("SDK error payload is not safe diagnostics; allowlisted classification excludes payload values", async () => {
  const s = transport([
    {
      status: 400,
      body: {
        "odata.error": {
          code: "InvalidInput",
          message: { lang: "en-US", value: JSON.stringify(record) },
        },
      },
    },
  ]);
  let failure: any;
  try {
    await s.store.put(record);
  } catch (error) {
    failure = error;
  }
  expect(Boolean(failure)).toBe(true);
  expect(describeError(failure).message.includes(record.digest)).toBe(true);
  // Proposed diagnostic boundary: bounded class only, never SDK name/message/body.
  const diagnostic = {
    surface: "playground",
    action: "revoke",
    errorClass: failure.statusCode === 400 ? "invalid_record" : "store_unknown",
  };
  const serialized = JSON.stringify(diagnostic);
  for (const value of [
    record.label,
    record.salt,
    record.digest,
    record.project_id,
  ])
    expect(serialized.includes(value)).toBe(false);
});
// Discovery-only adapter prototype. The production KeyStore has no createOnce.
async function createOnce(client: any, entity: any) {
  try {
    await client.createEntity(entity);
    return "created";
  } catch (error: any) {
    return error.statusCode === 409 ? "conflict" : "unknown";
  }
}
async function deny(client: any) {
  const tombstone = {
    partitionKey: "apikey",
    rowKey: record.key_id,
    ...record,
    label: "",
    project_id: null,
    revoked_at: record.created_at,
    expires_at: record.created_at,
    quota_audio_seconds: 0,
    consumed_audio_seconds: 0,
    salt: "00".repeat(16),
    digest: "00".repeat(32),
  };
  const created = await createOnce(client, tombstone);
  if (created === "created") return "denied";
  if (created === "unknown") return "unknown";
  try {
    await client.updateEntity(
      {
        partitionKey: "apikey",
        rowKey: record.key_id,
        revoked_at: record.created_at,
      },
      "Merge",
      { etag: "*" },
    );
    return "denied";
  } catch {
    return "unknown";
  }
}
it("prototype denial creates full tombstone or updates existing record without Replace", async () => {
  for (const steps of [
    [{ status: 204 }],
    [conflict, { status: 204 }],
    [conflict, unavailable, unavailable],
  ]) {
    const s = transport([...steps]);
    expect(await deny(s.client)).toBe(
      steps.length === 3 ? "unknown" : "denied",
    );
    expect(s.calls[0].method).toBe("POST");
    expect(JSON.parse(s.calls[0].body)).toMatchObject({
      key_id: record.key_id,
      revoked_at: record.created_at,
      digest: "00".repeat(32),
    });
    for (const call of s.calls.slice(1)) {
      expect(call.method).toBe("PATCH");
      expect(JSON.parse(call.body)).not.toHaveProperty(
        "consumed_audio_seconds",
      );
    }
  }
});
it("prototype ambiguous create never treats conflict as a successful publication", async () => {
  const s = transport([unavailable, conflict]);
  expect(
    await createOnce(s.client, {
      partitionKey: "apikey",
      rowKey: record.key_id,
      ...record,
    }),
  ).toBe("conflict");
});
it("SDK conditional compaction refuses stale etag; it must not fall back to wildcard", async () => {
  const s = transport([
    {
      status: 412,
      body: {
        "odata.error": {
          code: "UpdateConditionNotSatisfied",
          message: { lang: "en-US", value: "fixture stale" },
        },
      },
    },
  ]);
  await expect(
    s.client.updateEntity(
      { partitionKey: "apikey", rowKey: record.key_id, ...record },
      "Replace",
      { etag: "fixture-etag" },
    ),
  ).rejects.toMatchObject({ statusCode: 412 });
  expect(s.calls).toHaveLength(1);
  expect(s.calls[0].method).toBe("PUT");
});
it("SDK paged inventory can stop after one bounded page and retains continuation", async () => {
  const s = transport([
    {
      status: 200,
      body: {
        value: [{ PartitionKey: "apikey", RowKey: record.key_id, ...record }],
      },
      headers: {
        "x-ms-continuation-NextPartitionKey": "apikey",
        "x-ms-continuation-NextRowKey": "next",
      },
    },
  ]);
  const page = await s.client
    .listEntities({ queryOptions: { filter: "PartitionKey eq 'apikey'" } })
    .byPage({ maxPageSize: 1 })
    .next();
  expect(page.value).toHaveLength(1);
  expect(Boolean(page.value.continuationToken)).toBe(true);
  expect(s.calls).toHaveLength(1);
  expect(s.calls[0].url).toContain("$top=1");
});
