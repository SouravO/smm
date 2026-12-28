import assert from "node:assert/strict";
import { test } from "node:test";
import { createMockProvider } from "../shared/providers/mock.ts";
import { CHECKS, passed, review } from "./run.ts";

const checks = Object.keys(CHECKS).map((id) => ({ id, result: id === "spelling" ? "fix" : "pass", seen: "s", fix: "" }));
const good = { read: "r", summary: "s", caption: "c", checks };
const reply = (value: object) =>
  createMockProvider([{ text: JSON.stringify(value), toolCalls: [], stopReason: "end", usage: { inputTokens: 0, outputTokens: 0 } }]);
const input = { business: "B", kind: "post" as const, caption: "c", fileNames: ["a.png"], media: [{ mimeType: "image/png", data: "AA" }] };

test("sends the files and counts the passed checks in code", async () => {
  const provider = reply(good);
  const result = await review(input, provider);
  assert.equal(passed(result), 7);
  const [message] = provider.requests[0].messages;
  assert.ok(message.role === "user" && message.media?.length === 1 && !message.text.includes("AA"));
});

test("a reply that skips a check is refused", async () => {
  await assert.rejects(review(input, reply({ ...good, checks: checks.slice(1) })), /expected parts/);
  await assert.rejects(review(input, reply({ ...good, checks: [...checks.slice(1), checks[1]] })), /expected parts/);
});
