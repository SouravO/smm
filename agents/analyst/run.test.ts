import assert from "node:assert/strict";
import { test } from "node:test";
import type { GenerateRequest, GenerateResponse, Provider } from "../shared/provider.ts";
import { analyse, summarize } from "./run.ts";

const good = { summary: "Little data.", working: [], problems: [], actions: [{ point: "Post more", evidence: "1 post" }], nextPosts: [{ idea: "i", format: "reel", caption: "c", why: "w" }], missing: ["ads"] };

function stubbed(reply: Partial<GenerateResponse>) {
  const asked: GenerateRequest[] = [];
  const provider: Provider = {
    async generate(request) {
      asked.push(request);
      return { text: "", toolCalls: [], stopReason: "end", usage: { inputTokens: 0, outputTokens: 0 }, ...reply };
    },
  };
  return { provider, asked };
}

test("a missing metric is left out of averages, not counted as zero", () => {
  const data = summarize({
    page: { instagram: [{ insights: { reach: 10 } }, { insights: { error: "nope" } }] },
  });
  assert.equal(data.totals.averageReach, 10);
  assert.equal(data.totals.averageInteractions, null);
});

test("sends only this business's data, with no tools, and reads fenced JSON", async () => {
  const { provider, asked } = stubbed({ text: "```json\n" + JSON.stringify(good) + "\n```" });
  const result = await analyse("Shop A", { page: { name: "Shop A" } }, provider);
  assert.deepEqual(result, good);
  assert.equal(asked[0].tools, undefined);
  assert.match(JSON.stringify(asked[0].messages), /Shop A/);
});

test("rejects a cut-off reply, a refusal and the wrong shape", async () => {
  for (const reply of [
    { text: JSON.stringify(good), stopReason: "max_tokens" as const },
    { stopReason: "refusal" as const },
    { text: "not json" },
    { text: '{"summary":"x"}' },
  ]) {
    await assert.rejects(analyse("Shop A", {}, stubbed(reply).provider), /AI/);
  }
});
