import assert from "node:assert/strict";
import { randomBytes } from "node:crypto";
import { test } from "node:test";
import { seal, unseal } from "./secret.ts";

test("a sealed token hides the text and opens only with the same key, unchanged", () => {
  process.env.TOKEN_KEY = randomBytes(32).toString("base64");
  const sealed = seal("meta-token");
  assert.doesNotMatch(sealed, /meta-token/);
  assert.notEqual(sealed, seal("meta-token"));
  assert.equal(unseal(sealed), "meta-token");
  assert.equal(unseal("old-plain-token"), "old-plain-token");

  const changed = Buffer.from(sealed.slice(5), "base64");
  changed[changed.length - 1] ^= 1;
  assert.throws(() => unseal("enc1:" + changed.toString("base64")));

  process.env.TOKEN_KEY = randomBytes(32).toString("base64");
  assert.throws(() => unseal(sealed));
  delete process.env.TOKEN_KEY;
  assert.throws(() => seal("x"), /TOKEN_KEY/);
});
