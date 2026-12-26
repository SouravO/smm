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

export type Message =
  | { role: "user"; text: string }
  | { role: "assistant"; text: string; toolCalls?: ToolCall[] }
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
  stopReason: "end" | "tool_use" | "max_tokens" | "other"; // max_tokens means cut off
  usage: { inputTokens: number; outputTokens: number };
}

export interface Provider {
  generate(request: GenerateRequest): Promise<GenerateResponse>;
}
