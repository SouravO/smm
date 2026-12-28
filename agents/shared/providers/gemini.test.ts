import assert from "node:assert/strict";
import { test } from "node:test";
import type { Message } from "../provider.ts";
import { createGeminiProvider } from "./gemini.ts";

function stubbed(...replies: (object | Response)[]) {
  const requests: { url: string; headers: any; body: any }[] = [];
  const provider = createGeminiProvider("test-model", "test-key", async (url, init) => {
    requests.push({ url: String(url), headers: init?.headers, body: JSON.parse(String(init?.body)) });
    const next = replies[requests.length - 1];
    return next instanceof Response ? next : Response.json(next);
  });
  return { provider, requests };
}

const user: Message = { role: "user", text: "hi" };
const userStep = { type: "user_input", content: [{ type: "text", text: "hi" }] };
const answer = (text: string) => ({ type: "model_output", content: [{ type: "text", text }] });
const call = (id: string) => ({ type: "function_call", id, name: "lookup", arguments: { q: id } });

test("maps the request, text and usage, keeping the key out of the URL", async () => {
  const { provider, requests } = stubbed({
    status: "completed",
    steps: [userStep, answer("hello")],
    usage: { total_input_tokens: 7, total_output_tokens: 3, total_thought_tokens: 5 },
  });

  const response = await provider.generate({ system: "be brief", messages: [user], maxOutputTokens: 50 });

  assert.equal(response.text, "hello");
  assert.equal(response.stopReason, "end");
  assert.deepEqual(response.usage, { inputTokens: 7, outputTokens: 8 });
  assert.deepEqual(response.providerContent, [answer("hello")]);
  assert.equal(requests[0].headers["x-goog-api-key"], "test-key");
  assert.doesNotMatch(requests[0].url, /test-key/);
  assert.deepEqual(requests[0].body, {
    model: "test-model",
    store: false,
    system_instruction: "be brief",
    input: [userStep],
    generation_config: { max_output_tokens: 50 },
  });
});

test("tool round trip replays the model steps unchanged", async () => {
  const steps = [{ type: "thought", signature: "sig" }, call("t1"), call("t2")];
  const { provider, requests } = stubbed(
    { status: "requires_action", steps },
    { status: "completed", steps: [answer("done")] },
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

  assert.deepEqual(requests[0].body.tools, [
    { type: "function", name: "lookup", description: "Look up", parameters: { type: "object" } },
  ]);
  assert.deepEqual(requests[1].body.input, [
    userStep,
    ...steps,
    { type: "function_result", call_id: "t1", name: "lookup", result: "one" },
    { type: "function_result", call_id: "t2", name: "lookup", result: "failed", is_error: true },
  ]);
});

test("rebuilds an assistant turn that has no provider content", async () => {
  const { provider, requests } = stubbed({ status: "completed", steps: [] });

  await provider.generate({
    messages: [user, { role: "assistant", text: "", toolCalls: [{ id: "t1", name: "lookup", input: { q: "t1" } }] }],
    maxOutputTokens: 50,
  });

  assert.deepEqual(requests[0].body.input, [userStep, call("t1")]);
});

test("cut-off replies have no tool calls; failures and HTTP errors throw", async () => {
  const { provider } = stubbed(
    { status: "incomplete", steps: [call("t1")] },
    { status: "failed", errors: [{ message: "nope" }] },
    new Response("quota exceeded", { status: 429 }),
  );
  const request = { messages: [user], maxOutputTokens: 50 };

  const cutOff = await provider.generate(request);
  assert.equal(cutOff.stopReason, "max_tokens");
  assert.deepEqual(cutOff.toolCalls, []);
  await assert.rejects(provider.generate(request), /nope/);
  await assert.rejects(provider.generate(request), /429.*quota exceeded/);
});

test("sends images and video with the text, using Gemini's name for iPhone video", async () => {
  const { provider, requests } = stubbed({ status: "completed", steps: [] });

  const media = [{ mimeType: "image/png", data: "AA" }, { mimeType: "video/quicktime", data: "BB" }];
  await provider.generate({ messages: [{ role: "user", text: "hi", media }], maxOutputTokens: 50 });

  assert.deepEqual(requests[0].body.input[0].content, [
    { type: "text", text: "hi" },
    { type: "image", mime_type: "image/png", data: "AA" },
    { type: "video", mime_type: "video/mov", data: "BB" },
  ]);
});
