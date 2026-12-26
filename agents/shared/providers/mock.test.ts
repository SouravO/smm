import assert from "node:assert/strict";
import { test } from "node:test";
import type { GenerateResponse, Message } from "../provider.ts";
import { createMockProvider } from "./mock.ts";

const reply = (text: string): GenerateResponse => ({
  text,
  toolCalls: [],
  stopReason: "end",
  usage: { inputTokens: 0, outputTokens: 0 },
});
const ask = (text: string) => ({ messages: [{ role: "user" as const, text }], maxOutputTokens: 100 });

test("returns responses in order and records each request", async () => {
  const mock = createMockProvider([reply("one"), reply("two")]);

  assert.equal((await mock.generate(ask("a"))).text, "one");
  assert.equal((await mock.generate(ask("b"))).text, "two");
  assert.deepEqual(mock.requests, [ask("a"), ask("b")]);
});

test("supports a tool call followed by its result", async () => {
  const call = { id: "call-1", name: "lookup", input: { q: "x" } };
  const mock = createMockProvider([
    { ...reply(""), toolCalls: [call], stopReason: "tool_use" },
    reply("done"),
  ]);
  const messages: Message[] = [{ role: "user", text: "go" }];

  const first = await mock.generate({ messages, maxOutputTokens: 100 });
  messages.push(
    { role: "assistant", text: first.text, toolCalls: first.toolCalls },
    { role: "tool", toolCallId: first.toolCalls[0].id, result: "found" },
  );
  const second = await mock.generate({ messages, maxOutputTokens: 100 });

  assert.equal(second.text, "done");
  assert.equal(mock.requests[0].messages.length, 1); // record is a copy
  assert.equal(mock.requests[1].messages.length, 3);
});

test("fails clearly when the script runs out", async () => {
  const mock = createMockProvider([]);

  await assert.rejects(mock.generate(ask("a")), /no response for request 1/);
});
