import assert from "node:assert/strict";
import { randomBytes } from "node:crypto";
import { mkdtemp, readFile, stat } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { test } from "node:test";
import { config, connect, loginUrl, readConnections, removeConnection, saveConnection } from "./meta.ts";

const meta = config({ META_APP_ID: "app", META_APP_SECRET: "shh" })!;

test("is off in production or without keys", () => {
  assert.equal(config({ META_APP_ID: "app", META_APP_SECRET: "shh", NODE_ENV: "production" }), null);
  assert.equal(config({ META_APP_ID: "app" }), null);
  assert.ok(config({ META_APP_ID: "app", META_APP_SECRET: "shh", NODE_ENV: "production", TOKEN_KEY: "set" }));
});

test("login URL asks for the ad scopes and never carries the secret", () => {
  const url = loginUrl(meta, "abc");
  assert.match(url, /state=abc/);
  assert.match(url, /ads_read/);
  assert.match(url, /ads_management/);
  assert.doesNotMatch(url, /shh|content_publish/);
});

test("connect keeps the long-lived token and reports missing scopes", async () => {
  const replies = [
    { access_token: "short" },
    { access_token: "long", expires_in: 5_000_000 },
    { id: "1", name: "Test User" },
    { data: ["pages_show_list", "instagram_basic"].map((permission) => ({ permission, status: "granted" })) },
    { data: [{ id: "p", name: "Page", instagram_business_account: { username: "shop" } }] },
    { data: { granular_scopes: [{ scope: "pages_show_list", target_ids: ["p", "q"] }] } },
    { id: "q", name: "Portfolio Page" },
  ];
  const result = await connect(meta, "code", (async () => Response.json(replies.shift())) as typeof fetch);
  assert.equal(result.token, "long");
  assert.deepEqual(result.pages, [{ id: "p", name: "Page", instagram: "shop" }, { id: "q", name: "Portfolio Page", instagram: undefined }]);
  assert.deepEqual(result.adAccounts, []);
  assert.ok(result.missing.includes("ads_read"));
});

test("with nothing granted, asks for no Pages or ad accounts", async () => {
  const replies = [{ access_token: "s" }, { access_token: "l" }, { id: "1", name: "Test User" }, { data: [] }];
  const result = await connect(meta, "code", (async () => Response.json(replies.shift())) as typeof fetch);
  assert.equal(replies.length, 0);
  assert.deepEqual([result.pages, result.adAccounts, result.expiresAt], [[], [], null]);
  assert.equal(result.missing.length, 6);
});

test("saves one private entry per login and removes it", async () => {
  const file = path.join(await mkdtemp(path.join(tmpdir(), "meta-")), "c.json");
  const one = { userId: "1", name: "A", token: "t", expiresAt: null, missing: [], pages: [], adAccounts: [] };
  await saveConnection(one, file);
  await saveConnection({ ...one, name: "B" }, file);
  await saveConnection({ ...one, userId: "2" }, file);
  assert.equal((await readConnections(file)).length, 2);
  assert.equal((await stat(file)).mode & 0o777, 0o600);
  await removeConnection("2", file);
  assert.deepEqual((await readConnections(file)).map((c) => c.name), ["B"]);
});

test("the saved file never holds the token once TOKEN_KEY is set", async () => {
  process.env.TOKEN_KEY = randomBytes(32).toString("base64");
  const file = path.join(await mkdtemp(path.join(tmpdir(), "meta-")), "c.json");
  await saveConnection({ userId: "1", name: "A", token: "plain-secret", expiresAt: null, missing: [], pages: [], adAccounts: [] }, file);
  assert.doesNotMatch(await readFile(file, "utf8"), /plain-secret/);
  assert.equal((await readConnections(file))[0].token, "plain-secret");
  delete process.env.TOKEN_KEY;
});
