// Creates, starts and pauses Meta ads. This code spends real money: it runs only from the owner's Approve button.
// Server code only. Meta's paging links carry the token, so replies are never logged or passed on whole.
const GRAPH = "https://graph.facebook.com/v27.0/";
const TAX = 1.18; // GST on Meta ads in India
export const MAX_BUDGET = 5000; // rupees per ad, a guard against typing mistakes

type Row = Record<string, any>;
export type Place = { key: string; name: string; type: "city" | "region"; region?: string };
export type AdDraft = {
  id: string;
  pageId: string;
  adAccountId: string;
  caption: string;
  images: { type: string; data: string }[]; // base64
  place: Place;
  days: number;
  budget: number; // rupees for the whole run, before tax
  jobAd: boolean;
  createdAt: string;
};

export const withTax = (rupees: number) => Math.round(rupees * TAX * 100) / 100;

function meta(token: string, fetchFn: typeof fetch) {
  return async (path: string, params: Record<string, unknown> = {}, method = "GET"): Promise<Row> => {
    const url = new URL(path, GRAPH);
    const body = new URLSearchParams({ access_token: token });
    for (const [key, value] of Object.entries(params)) body.set(key, typeof value === "string" ? value : JSON.stringify(value));
    if (method !== "POST") url.search = body.toString();
    const reply = await fetchFn(url, { method, cache: "no-store", signal: AbortSignal.timeout(60_000), ...(method === "POST" && { body }) });
    const json: any = await reply.json().catch(() => ({}));
    if (!reply.ok || json.error) throw new Error(json.error?.error_user_msg ?? json.error?.message ?? `Meta replied ${reply.status}`);
    return json;
  };
}

export async function findPlace(token: string, query: string, fetchFn = fetch): Promise<Place | null> {
  // shortcut: India only; take the country from the business when one is elsewhere.
  const { data } = await meta(token, fetchFn)("search", { type: "adgeolocation", q: query, location_types: ["city", "region"], country_code: "IN", limit: "5" });
  const found = data.find((p: Row) => p.name.toLowerCase() === query.toLowerCase()) ?? data[0];
  return found ? { key: found.key, name: found.name, type: found.type, region: found.region } : null;
}

// What the account allows right now, in rupees. `spendable` is null when there is no cap.
export async function limits(token: string, adAccountId: string, fetchFn = fetch) {
  const account = await meta(token, fetchFn)(adAccountId, { fields: "currency,min_daily_budget,spend_cap,amount_spent" });
  if (account.currency !== "INR") throw new Error("Only rupee (INR) ad accounts are supported");
  const cap = Number(account.spend_cap ?? 0);
  return {
    minDaily: Math.ceil(Number(account.min_daily_budget) / 100),
    // shortcut: money already promised to other running ads is not subtracted.
    spendable: cap ? Math.floor(cap - Number(account.amount_spent ?? 0)) / 100 : null,
  };
}

export function budgetProblem(budget: number, days: number, { minDaily, spendable }: { minDaily: number; spendable: number | null }) {
  if (!Number.isInteger(days) || days < 1 || days > 14) return "Choose 1 to 14 days.";
  if (!Number.isInteger(budget) || budget > MAX_BUDGET) return `Enter a whole budget up to ₹${MAX_BUDGET}.`;
  if (budget < minDaily * days) return `Meta needs at least ₹${minDaily * days} for ${days} days.`;
  if (spendable !== null && budget > spendable) return `The ad account can spend ₹${spendable} now. Add money or lower the budget.`;
  return null;
}

// A small test budget, worked out in code. null when the account cannot pay for one day.
export function suggestBudget({ minDaily, spendable }: { minDaily: number; spendable: number | null }) {
  for (const days of [2, 1]) {
    const budget = Math.floor(Math.min(Math.max(120, minDaily) * days, spendable ?? MAX_BUDGET));
    if (budget >= minDaily * days) return { days, budget };
  }
  return null;
}

// Everything is made paused and the campaign is switched on last, so a failure part-way cannot spend.
export async function launchAd(token: string, draft: AdDraft, name: string, fetchFn = fetch, now = new Date()) {
  const api = meta(token, fetchFn);
  const account = draft.adAccountId;

  const page = await api(draft.pageId, { fields: "instagram_business_account" });
  const instagram: string | undefined = page.instagram_business_account?.id;
  if (!instagram) throw new Error("This Page has no linked Instagram business account");

  const hashes: string[] = [];
  for (const image of draft.images) {
    const { images } = await api(`${account}/adimages`, { bytes: image.data }, "POST");
    hashes.push((Object.values(images)[0] as Row).hash);
  }

  const cta = { type: "INSTAGRAM_MESSAGE", value: { app_destination: "INSTAGRAM_DIRECT" } };
  const link = "https://www.instagram.com/";
  const linkData =
    hashes.length === 1
      ? { link, message: draft.caption, image_hash: hashes[0], call_to_action: cta }
      : {
          link,
          message: draft.caption,
          call_to_action: cta,
          child_attachments: hashes.map((image_hash) => ({ link, image_hash, name: "Chat with us", call_to_action: cta })),
          multi_share_end_card: false,
          multi_share_optimized: false, // keeps the slides in order
        };
  const { place } = draft;
  const geo = place.type === "city" ? { cities: [{ key: place.key, radius: 40, distance_unit: "kilometer" }] } : { regions: [{ key: place.key }] };
  const endsAt = new Date(now.getTime() + draft.days * 86_400_000).toISOString();

  const { id: campaignId } = await api(
    `${account}/campaigns`,
    {
      name,
      objective: "OUTCOME_ENGAGEMENT",
      // Meta requires job ads to be declared.
      special_ad_categories: draft.jobAd ? ["EMPLOYMENT"] : [],
      ...(draft.jobAd && { special_ad_category_country: ["IN"] }),
      is_adset_budget_sharing_enabled: "false",
      status: "PAUSED",
    },
    "POST",
  );
  try {
    const { id: adsetId } = await api(
      `${account}/adsets`,
      {
        name,
        campaign_id: campaignId,
        optimization_goal: "CONVERSATIONS",
        billing_event: "IMPRESSIONS",
        bid_strategy: "LOWEST_COST_WITHOUT_CAP",
        destination_type: "INSTAGRAM_DIRECT",
        promoted_object: { page_id: draft.pageId },
        targeting: { age_min: 18, age_max: 65, geo_locations: geo, targeting_automation: { advantage_audience: 1 } },
        lifetime_budget: String(draft.budget * 100),
        end_time: endsAt,
        status: "PAUSED",
      },
      "POST",
    );
    const { id: creativeId } = await api(
      `${account}/adcreatives`,
      { name, object_story_spec: { page_id: draft.pageId, instagram_user_id: instagram, link_data: linkData } },
      "POST",
    );
    const { id: adId } = await api(`${account}/ads`, { name, adset_id: adsetId, creative: { creative_id: creativeId }, status: "PAUSED" }, "POST");
    for (const id of [adId, adsetId, campaignId]) await api(id, { status: "ACTIVE" }, "POST");
    return { campaignId, adId, endsAt };
  } catch (error) {
    // Deleting the campaign removes what was made under it.
    try {
      await api(campaignId, {}, "DELETE");
    } catch {
      throw new Error(`${(error as Error).message}. A half-made campaign "${name}" could not be removed: delete it in Ads Manager.`);
    }
    throw error;
  }
}

export async function pauseCampaign(token: string, campaignId: string, fetchFn = fetch) {
  await meta(token, fetchFn)(campaignId, { status: "PAUSED" }, "POST");
}

export async function adResults(token: string, adId: string, fetchFn = fetch) {
  const ad = await meta(token, fetchFn)(adId, { fields: "effective_status,issues_info,ad_review_feedback,adset{end_time},insights.date_preset(maximum){spend,impressions,clicks}" });
  return { ...ad, figures: ad.insights?.data?.[0] as Row | undefined };
}

export type Figures = { date: string; spend: number; reach: number; impressions: number; clicks: number; conversations: number };

const figures = (row: Row): Figures => ({
  date: row.date_start,
  spend: Number(row.spend ?? 0),
  reach: Number(row.reach ?? 0),
  impressions: Number(row.impressions ?? 0),
  clicks: Number(row.clicks ?? 0),
  // Meta leaves an action out of the list when there were none.
  conversations: Number(row.actions?.find((a: Row) => a.action_type === "onsite_conversion.messaging_conversation_started_7d")?.value ?? 0),
});

// The last 90 days including today, in Indian time. Reach is asked for separately: daily reach cannot be added up.
export async function adHistory(token: string, adAccountId: string, fetchFn = fetch, now = new Date()) {
  const day = (ms: number) => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" }).format(ms);
  const params = { time_range: { since: day(now.getTime() - 89 * 86_400_000), until: day(now.getTime()) }, fields: "spend,impressions,reach,clicks,actions", limit: "100" };
  const api = meta(token, fetchFn);
  const [daily, whole] = await Promise.all([
    api(`${adAccountId}/insights`, { ...params, time_increment: "1" }),
    api(`${adAccountId}/insights`, params),
  ]);
  return { total: whole.data[0] ? figures(whole.data[0]) : null, days: (daily.data as Row[]).map(figures).reverse() };
}
