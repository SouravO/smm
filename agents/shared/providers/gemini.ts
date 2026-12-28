import type { GenerateResponse, Message, Provider } from "../provider.ts";

const URL = "https://generativelanguage.googleapis.com/v1beta/interactions";

const STOP_REASONS: Record<string, GenerateResponse["stopReason"]> = {
  completed: "end",
  requires_action: "tool_use",
  incomplete: "max_tokens",
};

// Gemini Interactions API over plain fetch, stateless (`store: false`).
// shortcut: no retries or streaming, so a rate limit (429) fails the run;
// add backoff when agents make many calls.
export function createGeminiProvider(model: string, apiKey: string, fetchFn = fetch): Provider {
  return {
    async generate({ system, messages, tools, maxOutputTokens }) {
      const reply = await fetchFn(URL, {
        method: "POST",
        headers: { "content-type": "application/json", "x-goog-api-key": apiKey },
        body: JSON.stringify({
          model,
          store: false,
          system_instruction: system,
          input: toSteps(messages),
          tools: tools?.map((tool) => ({
            type: "function",
            name: tool.name,
            description: tool.description,
            parameters: tool.inputSchema,
          })),
          generation_config: { max_output_tokens: maxOutputTokens },
        }),
        signal: AbortSignal.timeout(300_000),
      });
      if (!reply.ok) throw new Error(`Gemini request failed (${reply.status}): ${await reply.text()}`);

      const body: any = await reply.json();
      if (body.status === "failed") throw new Error(`Gemini interaction failed: ${JSON.stringify(body.errors ?? [])}`);

      const steps: any[] = (body.steps ?? []).filter((step: any) => step.type !== "user_input");
      const stopReason = STOP_REASONS[body.status] ?? "other";
      return {
        text: steps
          .filter((step) => step.type === "model_output")
          .flatMap((step) => step.content ?? [])
          .map((block) => (block.type === "text" ? block.text : ""))
          .join(""),
        // A cut-off reply can hold half-finished tool calls: never run those.
        toolCalls:
          stopReason === "tool_use"
            ? steps
                .filter((step) => step.type === "function_call")
                .map((step) => ({ id: step.id, name: step.name, input: step.arguments }))
            : [],
        providerContent: steps, // includes thought signatures, which must be sent back unchanged
        stopReason,
        usage: {
          inputTokens: body.usage?.total_input_tokens ?? 0,
          // Thinking is reported separately but is output, as for other providers.
          outputTokens: (body.usage?.total_output_tokens ?? 0) + (body.usage?.total_thought_tokens ?? 0),
        },
      };
    },
  };
}

function toSteps(messages: Message[]): unknown[] {
  // Gemini rejects a result without its function name, which only the call carries.
  const names = new Map(
    messages.flatMap((message) => (message.role === "assistant" ? (message.toolCalls ?? []) : [])).map((c) => [c.id, c.name]),
  );
  return messages.flatMap((message): unknown[] => {
    if (message.role === "user") {
      const media = (message.media ?? []).map(({ mimeType, data }) => ({
        type: mimeType.startsWith("video/") ? "video" : "image",
        mime_type: mimeType === "video/quicktime" ? "video/mov" : mimeType, // Gemini's name for iPhone video
        data,
      }));
      return [{ type: "user_input", content: [{ type: "text", text: message.text }, ...media] }];
    }
    if (message.role === "tool") {
      return [{ type: "function_result", call_id: message.toolCallId, name: names.get(message.toolCallId), result: message.result, is_error: message.isError }];
    }
    if (message.providerContent) return message.providerContent as unknown[];
    return [
      ...(message.text ? [{ type: "model_output", content: [{ type: "text", text: message.text }] }] : []),
      ...(message.toolCalls ?? []).map(({ id, name, input }) => ({ type: "function_call", id, name, arguments: input })),
    ];
  });
}
