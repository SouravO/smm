import Anthropic from "@anthropic-ai/sdk";
import type { GenerateResponse, Media, Message, Provider } from "../provider.ts";

const STOP_REASONS: Record<string, GenerateResponse["stopReason"]> = {
  end_turn: "end",
  stop_sequence: "end",
  tool_use: "tool_use",
  max_tokens: "max_tokens",
  model_context_window_exceeded: "max_tokens",
  refusal: "refusal",
};

// The SDK handles retries, timeouts and credentials (API key or `ant` sign-in).
// shortcut: no streaming, so the SDK rejects maxOutputTokens above 21,333;
// switch to messages.stream() when an agent needs longer output.
export function createAnthropicProvider(model: string, client = new Anthropic()): Provider {
  return {
    async generate({ system, messages, tools, maxOutputTokens }) {
      const response = await client.messages.create({
        model,
        max_tokens: maxOutputTokens,
        system,
        messages: toAnthropicMessages(messages),
        tools: tools?.map((tool) => ({
          name: tool.name,
          description: tool.description,
          input_schema: tool.inputSchema as Anthropic.Tool.InputSchema,
        })),
      });

      const stopReason = STOP_REASONS[response.stop_reason ?? ""] ?? "other";
      return {
        text: response.content.map((block) => (block.type === "text" ? block.text : "")).join(""),
        // A cut-off or refused reply can hold half-finished tool calls: never run those.
        toolCalls:
          stopReason === "tool_use"
            ? response.content
                .filter((block) => block.type === "tool_use")
                .map(({ id, name, input }) => ({ id, name, input }))
            : [],
        providerContent: response.content,
        stopReason,
        usage: {
          inputTokens: response.usage.input_tokens,
          outputTokens: response.usage.output_tokens,
        },
      };
    },
  };
}

function toAnthropicMessages(messages: Message[]): Anthropic.MessageParam[] {
  const result: Anthropic.MessageParam[] = [];
  let toolResults: Anthropic.ToolResultBlockParam[] | undefined;

  for (const message of messages) {
    if (message.role === "tool") {
      // All results for one assistant turn belong in a single user message.
      if (!toolResults) {
        toolResults = [];
        result.push({ role: "user", content: toolResults });
      }
      toolResults.push({
        type: "tool_result",
        tool_use_id: message.toolCallId,
        content: message.result,
        is_error: message.isError,
      });
      continue;
    }
    toolResults = undefined;

    if (message.role === "user") {
      result.push({
        role: "user",
        content: message.media?.length ? [...message.media.map(toImage), { type: "text", text: message.text }] : message.text,
      });
    } else if (message.providerContent) {
      result.push({ role: "assistant", content: message.providerContent as Anthropic.ContentBlockParam[] });
    } else {
      const content: Anthropic.ContentBlockParam[] = message.text
        ? [{ type: "text", text: message.text }]
        : [];
      for (const call of message.toolCalls ?? []) {
        content.push({ type: "tool_use", id: call.id, name: call.name, input: call.input });
      }
      result.push({ role: "assistant", content });
    }
  }
  return result;
}

// Refused rather than dropped, so a review is never written about a file the model did not get.
function toImage({ mimeType, data }: Media): Anthropic.ImageBlockParam {
  if (!["image/jpeg", "image/png", "image/gif", "image/webp"].includes(mimeType)) {
    throw new Error(`The AI provider cannot read ${mimeType}`);
  }
  return { type: "image", source: { type: "base64", media_type: mimeType as "image/png", data } };
}
