import assert from "node:assert/strict";
import { test } from "node:test";
import { hasTemplate, slidesHtml } from "./slides.ts";

test("draws four slides and never lets text become markup", () => {
  const bad = '<img src="file:///etc/passwd">';
  const pages = slidesHtml({
    role: bad, pay: bad, bigPay: bad, payNote: bad, experience: bad, experienceNote: bad, keyword: bad,
    location: bad, headline: bad, details: [bad], looks: [bad], duties: [{ title: bad, note: bad }], caption: "",
  });
  assert.equal(pages.length, 4);
  assert.ok(pages.every((p) => !p.includes("<img")));
  assert.equal(hasTemplate("naattuvarthaanam"), false);
});
