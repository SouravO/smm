import type { Provider } from "../provider.ts";
import { createAnthropicProvider } from "./anthropic.ts";
import { createGeminiProvider } from "./gemini.ts";

// Picks the provider from server-side environment variables.
export function createProvider(env: NodeJS.ProcessEnv = process.env): Provider {
  switch (env.AI_PROVIDER) {
    case "anthropic":
      if (!env.ANTHROPIC_MODEL) throw new Error("Set ANTHROPIC_MODEL (see .env.example)");
      return createAnthropicProvider(env.ANTHROPIC_MODEL);
    case "gemini":
      if (!env.GEMINI_API_KEY) throw new Error("Set GEMINI_API_KEY (see .env.example)");
      if (!env.GEMINI_MODEL) throw new Error("Set GEMINI_MODEL (see .env.example)");
      return createGeminiProvider(env.GEMINI_MODEL, env.GEMINI_API_KEY);
    case "mock":
      return {
        async generate() {
          return {
            text: "[mock response: no AI was called]",
            toolCalls: [],
            stopReason: "end",
            usage: { inputTokens: 0, outputTokens: 0 },
          };
        },
      };
    default:
      throw new Error(`AI_PROVIDER must be "anthropic", "gemini" or "mock", got "${env.AI_PROVIDER ?? ""}"`);
  }
}
