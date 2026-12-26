import assert from "node:assert/strict";
import { test } from "node:test";
import { createProvider } from "./index.ts";

test("selects the mock provider and labels its reply", async () => {
  const response = await createProvider({ AI_PROVIDER: "mock" }).generate({ messages: [], maxOutputTokens: 1 });

  assert.match(response.text, /no AI was called/);
});

test("rejects missing or unknown configuration", () => {
  assert.throws(() => createProvider({}), /AI_PROVIDER must be/);
  assert.throws(() => createProvider({ AI_PROVIDER: "other" }), /got "other"/);
  assert.throws(() => createProvider({ AI_PROVIDER: "anthropic" }), /ANTHROPIC_MODEL/);
  assert.throws(() => createProvider({ AI_PROVIDER: "gemini" }), /GEMINI_API_KEY/);
  assert.throws(() => createProvider({ AI_PROVIDER: "gemini", GEMINI_API_KEY: "k" }), /GEMINI_MODEL/);
});
