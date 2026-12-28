import assert from "node:assert/strict";
import { test } from "node:test";
import { createMockProvider } from "../shared/providers/mock.ts";
import { research, stats } from "./run.ts";

const rival = {
  username: "rival",
  media: { data: [
    { permalink: "https://www.instagram.com/p/a/", timestamp: "2026-01-02T00:00:00+0000", comments_count: 4, media_type: "IMAGE" },
    { permalink: "https://www.instagram.com/p/b/", timestamp: "2025-01-01T00:00:00+0000", like_count: 10, comments_count: 0, media_type: "CAROUSEL_ALBUM" },
  ] },
};

test("figures leave hidden likes out and count only recent posts", () => {
  const result = stats(rival, Date.parse("2026-01-10"));
  assert.equal(result.averageLikes, 10);
  assert.equal(result.averageComments, 2);
  assert.equal(result.postsLast30Days, 1);
  assert.deepEqual(result.formats, { image: 1, carousel: 1 });
});

test("invented links are removed, and unreadable accounts are not sent", async () => {
  const item = (point: string, sources: string[]) => ({ point, evidence: "e", sources });
  const reply = { summary: "s", missing: [], tryNext: [], seen: [item("real", ["https://www.instagram.com/p/a/", "https://evil.example/"]), item("made up", ["https://www.instagram.com/p/z/"])] };
  const provider = createMockProvider([{ text: JSON.stringify(reply), toolCalls: [], stopReason: "end", usage: { inputTokens: 0, outputTokens: 0 } }]);

  const result = await research({ name: "B" }, undefined, [rival, { username: "gone", error: "x" }], provider);

  assert.deepEqual(result.seen, [item("real", ["https://www.instagram.com/p/a/"])]);
});

test("a post count that hit the read limit is marked as a minimum", () => {
  const now = Date.parse("2026-01-10");
  assert.equal(stats({ ...rival, media_count: 9 }, now).moreRecentPossible, false); // an old post was reached
  const onlyRecent = { media_count: 9, media: { data: [rival.media.data[0]] } };
  assert.equal(stats(onlyRecent, now).moreRecentPossible, true);
});
