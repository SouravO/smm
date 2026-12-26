// Manual live check, run with `npm run check:provider`. A real provider costs money.
import { createProvider } from "./providers/index.ts";

const response = await createProvider().generate({
  messages: [{ role: "user", text: "Reply with the single word: ready" }],
  maxOutputTokens: 4000, // thinking counts towards this limit
});
console.log({ text: response.text, stopReason: response.stopReason, usage: response.usage });
