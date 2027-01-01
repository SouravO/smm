import assert from "node:assert/strict";
import { test } from "node:test";
import { createMockProvider } from "../shared/providers/mock.ts";
import { writeSlides } from "./run.ts";

const good = {
  role: "Project Manager", pay: "₹40,000+ / month", bigPay: "₹40,000+", payNote: "n", experience: "1–2 years", experienceNote: "n",
  keyword: "PM", location: "Kozhikode, Kerala", headline: "h", details: ["Full-time"], looks: ["a"], duties: [{ title: "t", note: "n" }], caption: "c",
};
const reply = (value: object) =>
  createMockProvider([{ text: JSON.stringify(value), toolCalls: [], stopReason: "end", usage: { inputTokens: 0, outputTokens: 0 } }]);
const input = { business: "B", caption: "c", fixes: [], answers: "Full-time", media: [{ mimeType: "image/png", data: "AA" }] };

test("returns the slide text", async () => {
  assert.deepEqual(await writeSlides(input, reply(good)), good);
});

test("text too long for the design, or too many lines, is refused", async () => {
  await assert.rejects(writeSlides(input, reply({ ...good, role: "x".repeat(41) })), /expected parts/);
  await assert.rejects(writeSlides(input, reply({ ...good, looks: ["a", "b", "c", "d", "e"] })), /expected parts/);
});
