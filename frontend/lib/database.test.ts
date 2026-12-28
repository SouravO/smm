import assert from "node:assert/strict";
import { test } from "node:test";
import { readBusinessRows, writeBusinessRows } from "./database.ts";

const answering = (reply: object) => {
  const query: any = { select: () => query, order: () => query, upsert: () => query, then: (done: (r: object) => void) => done(reply) };
  return { from: () => query };
};

test("an empty column is a missing value, not null", async () => {
  const rows = [{ id: "a", name: "A", page_id: "1", ad_account_id: null, brief: null }];
  assert.deepEqual(await readBusinessRows(answering({ data: rows, error: null })), [{ id: "a", name: "A", pageId: "1" }]);
});

test("a database error throws instead of looking like no data", async () => {
  const failing = answering({ data: null, error: { message: "down" } });
  await assert.rejects(readBusinessRows(failing), /down/);
  await assert.rejects(writeBusinessRows(failing, []), /down/);
});
