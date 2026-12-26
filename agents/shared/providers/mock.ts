import type { GenerateRequest, GenerateResponse, Provider } from "../provider.ts";

// For tests: returns the scripted responses in order and records every request.
export function createMockProvider(responses: GenerateResponse[]) {
  const requests: GenerateRequest[] = [];

  const provider: Provider = {
    async generate(request) {
      // Copy, so later changes by the caller do not rewrite the record.
      requests.push(structuredClone(request));
      const response = responses[requests.length - 1];
      if (!response) {
        throw new Error(`Mock provider has no response for request ${requests.length}`);
      }
      return structuredClone(response);
    },
  };

  return { ...provider, requests };
}
