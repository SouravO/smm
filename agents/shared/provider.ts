// The only AI interface that agents may use. The model name is provider
// configuration, so it never appears in a request.

export interface ToolDefinition {
  name: string;
  description: string;
  inputSchema: Record<string, unknown>; // JSON Schema
}

export interface ToolCall {
  id: string;
  name: string;
  input: unknown; // produced by a model: validate before using
}

// An image or video sent with a user message; `data` is base64.
export type Media = { mimeType: string; data: string };

export type Message =
  | { role: "user"; text: string; media?: Media[] }
  | { role: "assistant"; text: string; toolCalls?: ToolCall[]; providerContent?: unknown }
  | { role: "tool"; toolCallId: string; result: string; isError?: boolean };

export interface GenerateRequest {
  system?: string;
  messages: Message[];
  tools?: ToolDefinition[];
  maxOutputTokens: number;
}

export interface GenerateResponse {
  text: string;
  toolCalls: ToolCall[];
  // Opaque data the provider needs back (such as thinking blocks). Copy it,
  // unchanged, into the assistant message when continuing a conversation.
  providerContent?: unknown;
  stopReason: "end" | "tool_use" | "max_tokens" | "refusal" | "other"; // max_tokens means cut off
  usage: { inputTokens: number; outputTokens: number };
}

export interface Provider {
  generate(request: GenerateRequest): Promise<GenerateResponse>;
}
