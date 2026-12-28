import assert from "node:assert/strict";
import { mkdtemp, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { test } from "node:test";
import { aiProblem, pullResults, readSnapshot } from "./results.ts";

test("free Gemini needs an explicit yes, and the mock never receives account data", () => {
  const gemini = { AI_PROVIDER: "gemini", GEMINI_API_KEY: "k", GEMINI_MODEL: "m" };
  assert.ok(aiProblem(gemini));
  assert.equal(aiProblem({ ...gemini, GEMINI_ALLOW_FREE_TIER: "true" }), null);
  assert.ok(aiProblem({ AI_PROVIDER: "mock" }));
  assert.ok(aiProblem({ AI_PROVIDER: "anthropic", ANTHROPIC_MODEL: "m" }));
  assert.equal(aiProblem({ AI_PROVIDER: "anthropic", ANTHROPIC_MODEL: "m", ANTHROPIC_API_KEY: "k" }), null);
});

test("an expired login is not used", async () => {
  const login = { userId: "1", name: "n", token: "t", expiresAt: "2000-01-01T00:00:00Z", missing: [], pages: [{ id: "10", name: "p" }], adAccounts: [] };
  await assert.rejects(pullResults({ id: "a", name: "A", pageId: "10" }, [login]), /No connected login/);
});

test("a failed pull throws, so the last good data is kept", async () => {
  const login = { userId: "1", name: "n", token: "t", expiresAt: null, missing: [], pages: [{ id: "10", name: "p" }], adAccounts: [] };
  const failing = async () => Response.json({ error: { message: "token revoked" } }, { status: 401 });
  await assert.rejects(pullResults({ id: "a", name: "A", pageId: "10" }, [login], failing), /token revoked/);
});

test("saved data is ignored after the business moves to another Page", async () => {
  const file = path.join(await mkdtemp(path.join(tmpdir(), "results-")), "snapshot.json");
  await writeFile(file, JSON.stringify({ pageId: "10" }));
  assert.ok(await readSnapshot({ id: "a", name: "A", pageId: "10" }, file));
  assert.equal(await readSnapshot({ id: "a", name: "A", pageId: "11" }, file), null);
});
