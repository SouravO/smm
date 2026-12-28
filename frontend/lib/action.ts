// Shared by the server actions. Server code only.
import { redirect } from "next/navigation";
import { readBusinesses } from "./businesses.ts";
import { requireSignIn } from "./session.ts";

// The id comes from the browser, so only a saved business is accepted.
export async function savedBusiness(formData: FormData) {
  await requireSignIn();
  const business = (await readBusinesses()).find((b) => b.id === formData.get("businessId"));
  if (!business) redirect("/businesses");
  return business;
}

// A fixed code for the address bar, never the error text.
export function aiFailure(error: unknown) {
  const { message, status: sdkStatus } = error as Error & { status?: number };
  // The Gemini provider puts the status only in its message.
  const status = sdkStatus ?? Number(message.match(/request failed \((\d+)\)/)?.[1]);
  console.error("AI run failed:", message);
  if (status === 401 || status === 403) return "analyse-key";
  if (status === 402) return "analyse-billing";
  // A daily limit will not clear in minutes, so it gets its own message.
  if (status === 429 && /per day/i.test(message)) return "analyse-quota";
  if (status === 429 || status === 503) return "analyse-busy";
  return message.startsWith("The AI ") ? "analyse-reply" : "analyse-failed";
}
