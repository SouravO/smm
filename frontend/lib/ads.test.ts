import assert from "node:assert/strict";
import { mkdtemp } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { test } from "node:test";
import { claimDraftAd, saveDraftAd } from "./ad-store.ts";
import { adHistory, budgetProblem, launchAd, suggestBudget, type AdDraft } from "./ads.ts";

const draft: AdDraft = {
  id: "d1", pageId: "10", adAccountId: "act_1", caption: "Hiring", images: [{ type: "image/png", data: "a" }, { type: "image/png", data: "b" }],
  place: { key: "1", name: "Calicut", type: "city" }, days: 2, budget: 240, jobAd: true, createdAt: "2027-01-01T00:00:00Z",
};

// Answers like Meta and records every write. `fail` names a path that is refused.
function fake(fail?: string) {
  const writes: string[] = [];
  const fetchFn = (async (input: URL, init: RequestInit) => {
    const route = input.pathname.replace("/v27.0/", "");
    const body = init.body as URLSearchParams | undefined;
    if (init.method !== "GET") writes.push(`${init.method} ${route} ${body?.get("status") ?? ""}`.trim());
    if (route === fail) return Response.json({ error: { message: "refused" } }, { status: 400 });
    if (route === "10") return Response.json({ instagram_business_account: { id: "20" } });
    if (route.endsWith("adimages")) return Response.json({ images: { bytes: { hash: "h" } } });
    return Response.json({ id: route.split("/").pop() });
  }) as typeof fetch;
  return { fetchFn, writes };
}

test("builds everything paused and switches the campaign on last", async () => {
  const { fetchFn, writes } = fake();
  await launchAd("t", draft, "n", fetchFn);
  assert.deepEqual(writes.slice(2), [
    "POST act_1/campaigns PAUSED", "POST act_1/adsets PAUSED", "POST act_1/adcreatives", "POST act_1/ads PAUSED",
    "POST ads ACTIVE", "POST adsets ACTIVE", "POST campaigns ACTIVE",
  ]);
});

test("a refused step removes the campaign and never switches anything on", async () => {
  const { fetchFn, writes } = fake("act_1/ads");
  await assert.rejects(launchAd("t", draft, "n", fetchFn), /refused/);
  assert.equal(writes.at(-1), "DELETE campaigns");
  assert.ok(!writes.some((w) => w.includes("ACTIVE")));
});

test("refuses budgets under Meta's minimum, over the money available, or over the guard", () => {
  const account = { minDaily: 94, spendable: 249.42 };
  assert.equal(budgetProblem(240, 2, account), null);
  assert.match(budgetProblem(180, 2, account)!, /at least ₹188/);
  assert.match(budgetProblem(300, 3, account)!, /can spend ₹249.42/);
  assert.match(budgetProblem(6000, 2, { minDaily: 94, spendable: null })!, /up to/);
});

test("a draft can be approved once, and only by its own id", async () => {
  const file = path.join(await mkdtemp(path.join(tmpdir(), "ad-")), "pending-ad.json");
  await saveDraftAd("x", draft, file);
  assert.equal(await claimDraftAd("x", "other", file), null);
  const results = await Promise.all([claimDraftAd("x", "d1", file), claimDraftAd("x", "d1", file)]);
  assert.equal(results.filter(Boolean).length, 1);
});

test("suggests a budget the account can pay, or nothing", () => {
  assert.deepEqual(suggestBudget({ minDaily: 94, spendable: 249.42 }), { days: 2, budget: 240 });
  assert.deepEqual(suggestBudget({ minDaily: 94, spendable: 150 }), { days: 1, budget: 120 });
  assert.equal(suggestBudget({ minDaily: 94, spendable: 50 }), null);
});

test("ad history reads conversations from actions and lists the newest day first", async () => {
  const row = (date_start: string, actions?: object[]) => ({ date_start, spend: "4.81", reach: "70", impressions: "85", clicks: "2", actions });
  const fetchFn = (async (url: URL) =>
    Response.json({
      data: url.searchParams.has("time_increment")
        ? [row("2026-12-29"), row("2026-12-30", [{ action_type: "onsite_conversion.messaging_conversation_started_7d", value: "3" }])]
        : [row("2026-12-29")],
    })) as typeof fetch;
  const history = await adHistory("t", "act_1", fetchFn);
  assert.deepEqual(history.days.map((d) => [d.date, d.conversations]), [["2026-12-30", 3], ["2026-12-29", 0]]);
  assert.equal(history.total?.spend, 4.81);
});
