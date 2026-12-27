import assert from "node:assert/strict";
import { mkdtemp } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { test } from "node:test";
import { addBusiness, assignAccounts, readBusinesses } from "./businesses.ts";

test("adds businesses and never shares a Page or ad account between two", async () => {
  const file = path.join(await mkdtemp(path.join(tmpdir(), "biz-")), "b.json");
  assert.equal(await addBusiness("  Test Shop ", file), true);
  assert.equal(await addBusiness("test shop", file), false);
  assert.equal(await addBusiness("   ", file), false);
  await addBusiness("Test-Shop", file);
  assert.deepEqual((await readBusinesses(file)).map((b) => b.id), ["test-shop", "test-shop-2"]);

  assert.equal(await assignAccounts("test-shop", "p1", "a1", file), true);
  assert.equal(await assignAccounts("test-shop-2", "p1", undefined, file), false);
  assert.equal(await assignAccounts("test-shop-2", undefined, "a1", file), false);
  assert.equal(await assignAccounts("missing", "p2", undefined, file), false);
  assert.equal(await assignAccounts("test-shop", undefined, undefined, file), true);
  assert.equal(await assignAccounts("test-shop-2", "p1", "a1", file), true);
});
