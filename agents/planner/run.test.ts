import assert from "node:assert/strict";
import { test } from "node:test";
import { createMockProvider } from "../shared/providers/mock.ts";
import { nextDays, plan } from "./run.ts";

const dates = ["2026-01-02", "2026-01-03"];
const post = (date: string, sources: string[] = []) => ({ date, format: "f", idea: "i", caption: "c", make: "m", why: "w", sources });
const snapshot = { page: { instagram: [{ permalink: "https://www.instagram.com/p/a/" }] } };
const run = (posts: object[]) =>
  plan(
    { business: "B", notes: "", postCount: 2, dates, snapshot },
    createMockProvider([{ text: JSON.stringify({ summary: "s", posts, ads: [], missing: [] }), toolCalls: [], stopReason: "end", usage: { inputTokens: 0, outputTokens: 0 } }]),
  );

test("the week starts tomorrow by India's date, even late in the UTC evening", () => {
  const days = nextDays(Date.parse("2026-01-01T20:00:00Z")); // already 2 January in India
  assert.equal(days.length, 7);
  assert.equal(days[0], "2026-01-03");
});

test("sorts posts by date and drops invented links", async () => {
  const result = await run([post(dates[1], ["https://evil.example/"]), post(dates[0], ["https://www.instagram.com/p/a/"])]);
  assert.deepEqual(result.posts.map((p) => [p.date, p.sources.length]), [[dates[0], 1], [dates[1], 0]]);
});

test("refuses a wrong count, a repeated day and a day outside the week", async () => {
  await assert.rejects(run([post(dates[0])]), /asked number/);
  await assert.rejects(run([post(dates[0]), post(dates[0])]), /asked number/);
  await assert.rejects(run([post(dates[0]), post("2027-01-01")]), /asked number/);
});
