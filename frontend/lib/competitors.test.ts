import assert from "node:assert/strict";
import { test } from "node:test";
import { parseCompetitors } from "./competitors.ts";

test("reads names, @names and links with or without https", () => {
  const typed = "one, @Two\nhttps://www.instagram.com/three/?hl=en instagram.com/four one bad){name";
  assert.deepEqual(parseCompetitors(typed), ["one", "two", "three", "four"]);
});
