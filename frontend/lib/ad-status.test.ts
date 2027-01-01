import assert from "node:assert/strict";
import { test } from "node:test";
import { adStatus } from "./ad-status.ts";

const now = "2027-01-02T00:00:00Z";

test("a rejected ad says so and keeps Meta's reasons", () => {
  const ad = {
    effective_status: "WITH_ISSUES",
    issues_info: [{ error_message: "Cannot enable ad with ad review rejected" }],
    ad_review_feedback: { global: { Gambling: "Not allowed." } },
  };
  assert.deepEqual(adStatus(ad, now), { status: "Rejected", reason: "Gambling: Not allowed. Cannot enable ad with ad review rejected" });
});

test("an active ad is Ended once its ad set is over, and other statuses are readable", () => {
  const ad = { effective_status: "ACTIVE", adset: { end_time: "2027-01-01T23:00:00+0530" } };
  assert.equal(adStatus(ad, now).status, "Ended");
  assert.equal(adStatus(ad, "2027-01-01T10:00:00Z").status, "Active");
  assert.equal(adStatus({ effective_status: "CAMPAIGN_PAUSED" }, now).status, "Campaign paused");
});
