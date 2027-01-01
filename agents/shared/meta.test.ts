import assert from "node:assert/strict";
import { test } from "node:test";
import { createMeta } from "./meta.ts";

// Answers by path, and records what was asked.
function stubbed(replies: Record<string, object | Response>) {
  const asked: URL[] = [];
  const meta = createMeta("user-secret", async (input, init) => {
    const url = new URL(String(input));
    asked.push(url);
    assert.equal(init?.method, undefined); // GET only
    const path = url.pathname.replace("/v27.0/", "");
    const after = url.searchParams.get("after");
    const reply = replies[after ? `${path}?${after}` : path];
    if (reply instanceof Response) return reply;
    return reply ? Response.json(reply) : Response.json({ error: { message: "nope" } }, { status: 400 });
  });
  return { meta, asked };
}

test("follows every campaign page using cursors", async () => {
  const { meta } = stubbed({
    act_1: { name: "Shop", currency: "INR" },
    "act_1/insights": { data: [{ spend: "1" }], paging: { cursors: { after: "c2" }, next: "https://x?access_token=user-secret" } },
    "act_1/insights?c2": { data: [{ spend: "2" }], paging: { cursors: { after: "c3" } } },
    "act_1/ads": { data: [{ effective_status: "DISAPPROVED" }] },
  });

  const result: any = await meta.pull({ adAccountId: "act_1" });

  assert.deepEqual(result.ads.campaigns, [{ spend: "1" }, { spend: "2" }]);
  assert.deepEqual(result.ads.ads, [{ effective_status: "DISAPPROVED" }]);
  assert.equal(result.page, undefined);
});

test("pulls only the selected Page, keeps going after a failed metric, and saves no token", async () => {
  const { meta, asked } = stubbed({
    "10": { name: "Perfume", access_token: "page-secret", instagram_business_account: { id: "20" } },
    "20": { username: "shop", followers_count: 7 },
    "10/published_posts": { data: [{ id: "10_1", message: "hi" }] },
    // "10_1/insights" is missing, so it fails.
    "20/media": { data: [{ id: "30", media_product_type: "REELS" }] },
    "30/insights": { data: [{ name: "reach", values: [{ value: 5 }] }] },
  });

  const result: any = await meta.pull({ pageId: "10" });

  assert.equal(result.page.profile.followers_count, 7);
  assert.match(result.page.posts[0].insights.error, /nope/);
  assert.deepEqual(result.page.instagram[0].insights, { reach: 5 });
  assert.doesNotMatch(JSON.stringify(result), /secret/);
  assert.ok(asked.every((url) => /\/(10|10_1|20|30)(\/|$)/.test(url.pathname)));
});

test("lists accounts without their tokens and reports errors without the URL", async () => {
  const { meta } = stubbed({
    "me/accounts": { data: [{ id: "10", name: "Perfume", access_token: "page-secret" }] },
    "me/permissions": { data: [] },
    "me/adaccounts": new Response("not json", { status: 500 }),
  });

  const result = await meta.list();

  assert.deepEqual(result.pages, [{ id: "10", name: "Perfume" }]);
  assert.match(JSON.stringify(result.adAccounts), /500/);
  assert.doesNotMatch(JSON.stringify(result), /secret/);
});

test("competitor lookups refuse anything but a username and keep going after a failure", async () => {
  const { meta, asked } = stubbed({ "10": { instagram_business_account: { id: "20" } } });

  const [bad, missing] = await meta.competitors("10", ["a){id},me{token", "nobody"]);

  assert.match(bad.error, /Not an Instagram username/);
  assert.match(missing.error, /nope/);
  assert.equal(asked.length, 2); // the Page, then only the valid name
});
