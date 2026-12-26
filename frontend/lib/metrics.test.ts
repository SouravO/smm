import assert from "node:assert/strict";
import { test } from "node:test";
import { costPer, PERIOD_WEEKS, summarize } from "./metrics.ts";
import { businesses, overviews } from "./sample-data.ts";

test("cost ratios come from period totals and never divide by zero", () => {
  const week = (spend: number, conversions: number) => ({ spend, conversions, leads: 0, revenue: 0 });
  const weeks = [...Array(4).fill(week(100, 10)), week(100, 1), week(100, 9), week(100, 5), week(100, 5)];

  const cost = summarize(weeks, "acquisitionCost");

  assert.equal(cost.value, 20); // 400 / 20, not the average of the weekly ratios
  assert.equal(cost.change, 1); // previous period was 10
  assert.equal(costPer(50, 0), null);
  assert.equal(summarize(weeks, "leads").change, null); // previous total is zero
});

test("sample campaigns add up to the current period", () => {
  for (const { id } of businesses) {
    const { weeks, campaigns } = overviews[id];
    const current = weeks.slice(-PERIOD_WEEKS);
    const sum = (rows: { spend: number; leads: number }[], key: "spend" | "leads") =>
      rows.reduce((total, row) => total + row[key], 0);

    assert.equal(sum(campaigns, "spend"), sum(current, "spend"), id);
    assert.equal(sum(campaigns, "leads"), sum(current, "leads"), id);
  }
});
