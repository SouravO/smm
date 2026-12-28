import Anthropic from "@anthropic-ai/sdk";
import assert from "node:assert/strict";
import { test } from "node:test";
import type { Message } from "../provider.ts";
import { createAnthropicProvider } from "./anthropic.ts";

// The real SDK with a stubbed network, so the actual request body is checked.
function stubbed(...replies: { content: unknown[]; stop_reason: string }[]) {
  const bodies: any[] = [];
  const client = new Anthropic({
    apiKey: "test-key",
    baseURL: "http://stub.invalid",
    maxRetries: 0,
    fetch: async (_url, init) => {
      bodies.push(JSON.parse(String(init?.body)));
      return Response.json({
        id: "msg_1",
        type: "message",
        role: "assistant",
        model: "test-model",
        usage: { input_tokens: 7, output_tokens: 3 },
        ...replies[bodies.length - 1],
      });
    },
  });
  return { provider: createAnthropicProvider("test-model", client), bodies };
}

const user: Message = { role: "user", text: "hi" };

test("maps the request, text and usage", async () => {
  const { provider, bodies } = stubbed({ content: [{ type: "text", text: "hello" }], stop_reason: "end_turn" });

  const response = await provider.generate({ system: "be brief", messages: [user], maxOutputTokens: 50 });

  assert.equal(response.text, "hello");
  assert.equal(response.stopReason, "end");
  assert.deepEqual(response.usage, { inputTokens: 7, outputTokens: 3 });
  assert.deepEqual(bodies[0], {
    model: "test-model",
    max_tokens: 50,
    system: "be brief",
    messages: [{ role: "user", content: "hi" }],
  });
});

test("tool round trip replays provider content and merges results", async () => {
  const content = [
    { type: "thinking", thinking: "", signature: "sig" },
    { type: "tool_use", id: "t1", name: "lookup", input: { q: 1 } },
    { type: "tool_use", id: "t2", name: "lookup", input: { q: 2 } },
  ];
  const { provider, bodies } = stubbed(
    { content, stop_reason: "tool_use" },
    { content: [{ type: "text", text: "done" }], stop_reason: "end_turn" },
  );
  const tools = [{ name: "lookup", description: "Look up", inputSchema: { type: "object" } }];

  const first = await provider.generate({ messages: [user], tools, maxOutputTokens: 50 });
  assert.equal(first.toolCalls.length, 2);
  await provider.generate({
    messages: [
      user,
      { role: "assistant", text: first.text, toolCalls: first.toolCalls, providerContent: first.providerContent },
      { role: "tool", toolCallId: "t1", result: "one" },
      { role: "tool", toolCallId: "t2", result: "failed", isError: true },
    ],
    tools,
    maxOutputTokens: 50,
  });

  assert.deepEqual(bodies[0].tools, [{ name: "lookup", description: "Look up", input_schema: { type: "object" } }]);
  assert.deepEqual(bodies[1].messages.slice(1), [
    { role: "assistant", content },
    {
      role: "user",
      content: [
        { type: "tool_result", tool_use_id: "t1", content: "one" },
        { type: "tool_result", tool_use_id: "t2", content: "failed", is_error: true },
      ],
    },
  ]);
});

test("rebuilds an assistant turn that has no provider content", async () => {
  const { provider, bodies } = stubbed({ content: [], stop_reason: "end_turn" });

  await provider.generate({
    messages: [user, { role: "assistant", text: "", toolCalls: [{ id: "t1", name: "lookup", input: {} }] }],
    maxOutputTokens: 50,
  });

  assert.deepEqual(bodies[0].messages[1].content, [{ type: "tool_use", id: "t1", name: "lookup", input: {} }]);
});

test("reports refusal and cut-off replies without tool calls", async () => {
  const half = [{ type: "tool_use", id: "t1", name: "lookup", input: {} }];
  const { provider } = stubbed(
    { content: [], stop_reason: "refusal" },
    { content: half, stop_reason: "max_tokens" },
  );
  const request = { messages: [user], maxOutputTokens: 50 };

  assert.equal((await provider.generate(request)).stopReason, "refusal");
  const cutOff = await provider.generate(request);
  assert.equal(cutOff.stopReason, "max_tokens");
  assert.deepEqual(cutOff.toolCalls, []);
});

test("sends images, and refuses video rather than dropping it", async () => {
  const bodies: any[] = [];
  const client = { messages: { create: async (body: any) => (bodies.push(body), { content: [], stop_reason: "end_turn", usage: { input_tokens: 0, output_tokens: 0 } }) } };
  const provider = createAnthropicProvider("m", client as any);
  const ask = (mimeType: string) =>
    provider.generate({ messages: [{ role: "user", text: "hi", media: [{ mimeType, data: "AA" }] }], maxOutputTokens: 10 });

  await ask("image/png");
  assert.equal(bodies[0].messages[0].content[0].source.media_type, "image/png");
  await assert.rejects(ask("video/mp4"), /cannot read/);
  assert.equal(bodies.length, 1);
});
