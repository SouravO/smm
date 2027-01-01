// What Meta says about one ad, in words for the dashboard.
type Ad = {
  effective_status?: string;
  issues_info?: { error_message?: string }[];
  ad_review_feedback?: { global?: Record<string, string> };
  adset?: { end_time?: string };
};

export function adStatus(ad: Ad, pulledAt: string) {
  const policies = Object.entries(ad.ad_review_feedback?.global ?? {}).map(([policy, text]) => `${policy}: ${text}`);
  const issues = (ad.issues_info ?? []).map((issue) => issue.error_message).filter(Boolean);
  const reason = [...policies, ...issues].join(" ");
  const raw = ad.effective_status ?? "UNKNOWN";
  // Meta keeps calling an ad ACTIVE after its ad set has ended.
  const ended = raw === "ACTIVE" && Date.parse(ad.adset?.end_time ?? "") < Date.parse(pulledAt);
  const rejected = raw === "DISAPPROVED" || /review rejected/i.test(reason);
  const words = raw.toLowerCase().replaceAll("_", " ");
  return { status: rejected ? "Rejected" : ended ? "Ended" : words[0].toUpperCase() + words.slice(1), reason };
}
