import assert from "node:assert/strict";
import { test } from "node:test";
import { createMockProvider } from "../shared/providers/mock.ts";
import { writeAd } from "./run.ts";

const good = { caption: "c", place: "Kozhikode", jobAd: true, why: "w", fixes: [], questions: [] };
const reply = (value: object) =>
  createMockProvider([{ text: JSON.stringify(value), toolCalls: [], stopReason: "end", usage: { inputTokens: 0, outputTokens: 0 } }]);
const input = { business: "B", media: [{ mimeType: "image/png", data: "AA" }] };

test("sends the slides and returns the suggestion", async () => {
  const provider = reply(good);
  assert.deepEqual(await writeAd(input, provider), good);
  const [message] = provider.requests[0].messages;
  assert.ok(message.role === "user" && message.media?.length === 1 && !message.text.includes("AA"));
});

test("a reply with a missing or wrong part is refused", async () => {
  await assert.rejects(writeAd(input, reply({ ...good, jobAd: "yes" })), /expected parts/);
});
