import assert from "node:assert/strict";
import { test } from "node:test";
import { MAX_BYTES, mediaProblem } from "./media.ts";

const image = { type: "image/png", size: 10 };
const video = { type: "video/quicktime", size: 10 };

test("accepts one video or up to ten images within the size limit", () => {
  assert.equal(mediaProblem([video]), null);
  assert.equal(mediaProblem(Array(10).fill(image)), null);
  assert.ok(mediaProblem([]));
  assert.ok(mediaProblem([video, image]));
  assert.ok(mediaProblem(Array(11).fill(image)));
  assert.ok(mediaProblem([{ type: "application/pdf", size: 1 }]));
  assert.ok(mediaProblem([{ ...image, size: MAX_BYTES + 1 }]));
});
