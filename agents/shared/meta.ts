// Read-only Meta Graph API client. It only sends GET requests.
// The token travels in the URL, so URLs must never be logged or saved.

const BASE = "https://graph.facebook.com/v27.0/";

type Row = Record<string, any>;

export const isUsername = (value: string) => /^[A-Za-z0-9._]{1,30}$/.test(value);

export function createMeta(token: string, fetchFn = fetch) {
  async function get(path: string, params: Record<string, string> = {}, accessToken = token): Promise<any> {
    const url = new URL(path, BASE);
    url.search = new URLSearchParams({ ...params, access_token: accessToken }).toString();
    const reply = await fetchFn(url, { signal: AbortSignal.timeout(60_000) });
    const body: any = await reply.json().catch(() => ({}));
    if (!reply.ok) throw new Error(`Meta ${path} failed (${reply.status}): ${body.error?.message ?? "no message"}`);
    return body;
  }

  // Follows cursors rather than `next`, because `next` URLs carry the token.
  async function all(path: string, params: Record<string, string> = {}, accessToken = token): Promise<Row[]> {
    const rows: Row[] = [];
    let after: string | undefined;
    do {
      const page = await get(path, after ? { ...params, after } : params, accessToken);
      rows.push(...page.data);
      after = page.paging?.next ? page.paging.cursors?.after : undefined;
    } while (after);
    return rows;
  }

  // One failed part is recorded and the rest still runs. It is never reported as zero.
  const attempt = <T>(work: Promise<T>) => work.catch((error: Error) => ({ error: error.message }));

  const metrics = async (id: string, metric: string, accessToken?: string) =>
    Object.fromEntries(
      (await get(`${id}/insights`, { metric }, accessToken)).data.map((m: Row) => [m.name, m.values?.[0]?.value]),
    );

  async function page(pageId: string) {
    const info = await get(pageId, { fields: "name,category,about,followers_count,access_token,instagram_business_account" });
    const pageToken: string = info.access_token;
    const instagramId: string | undefined = info.instagram_business_account?.id;

    // shortcut: latest 25 posts and media only; page through when history matters.
    const posts = async () => {
      const { data } = await get(`${pageId}/published_posts`, { fields: "id,message,created_time,permalink_url", limit: "25" }, pageToken);
      return Promise.all(
        data.map(async (post: Row) => ({
          id: post.id,
          message: post.message,
          created_time: post.created_time,
          permalink_url: post.permalink_url,
          insights: await attempt(metrics(post.id, "post_media_view,post_clicks", pageToken)),
        })),
      );
    };
    const media = async () => {
      const { data } = await get(`${instagramId}/media`, {
        fields: "id,caption,media_type,media_product_type,permalink,timestamp,like_count,comments_count",
        limit: "25",
      });
      return Promise.all(
        data.map(async (item: Row) => ({
          ...item,
          // Stories and ad media take other metrics, so they are not requested.
          insights: ["FEED", "REELS"].includes(item.media_product_type)
            ? await attempt(metrics(item.id, "reach,views,likes,comments,saved,shares,total_interactions"))
            : undefined,
        })),
      );
    };

    const profile = () =>
      get(instagramId!, { fields: "username,biography,website,followers_count,follows_count,media_count" });

    return {
      name: info.name,
      category: info.category,
      about: info.about,
      followers: info.followers_count,
      profile: instagramId ? await attempt(profile()) : undefined,
      posts: await attempt(posts()),
      instagram: instagramId ? await attempt(media()) : "No Instagram business account linked to this Page",
    };
  }

  async function ads(accountId: string) {
    const account = await get(accountId, { fields: "name,currency" });
    return {
      name: account.name,
      currency: account.currency,
      period: "last_30d",
      // `actions` (leads, purchases) is kept as returned: its types can overlap, so do not add them up.
      campaigns: await all(`${accountId}/insights`, {
        level: "campaign",
        date_preset: "last_30d",
        fields: "campaign_id,campaign_name,spend,impressions,reach,clicks,actions,date_start,date_stop",
        limit: "100",
      }),
      // Rejected ads have no results, so statuses are read separately.
      ads: await attempt(all(`${accountId}/ads`, {
        fields: "name,effective_status,issues_info,ad_review_feedback,campaign{name},adset{end_time}",
        limit: "100",
      })),
    };
  }

  // Public figures of other business or creator accounts, asked through our own Instagram account.
  async function competitors(pageId: string, usernames: string[]) {
    const info = await get(pageId, { fields: "instagram_business_account" });
    const id: string | undefined = info.instagram_business_account?.id;
    if (!id) throw new Error("No Instagram business account linked to this Page");
    const fields = "username,biography,followers_count,media_count,media.limit(25){caption,media_type,media_product_type,like_count,comments_count,timestamp,permalink}";
    return Promise.all(
      usernames.map(async (username): Promise<Row> => {
        // The name goes inside the `fields` expression, so nothing but a username may get there.
        if (!isUsername(username)) return { username, error: "Not an Instagram username" };
        const found = await attempt(get(id, { fields: `business_discovery.username(${username}){${fields}}` }));
        return "error" in found ? { username, error: found.error } : { ...found.business_discovery, username };
      }),
    );
  }

  return {
    competitors,
    // What this token can see, without any tokens in the result.
    async list() {
      const pick = async (path: string, fields: string) =>
        attempt(all(path, { fields }).then((rows) => rows.map((row) => Object.fromEntries(fields.split(",").map((f) => [f, row[f]])))));
      return {
        pages: await pick("me/accounts", "id,name"),
        adAccounts: await pick("me/adaccounts", "id,name,currency"),
        permissions: await pick("me/permissions", "permission,status"),
      };
    },
    // Only the IDs asked for: one token can see several clients' accounts.
    async pull({ pageId, adAccountId }: { pageId?: string; adAccountId?: string }) {
      return {
        pulledAt: new Date().toISOString(),
        page: pageId ? await attempt(page(pageId)) : undefined,
        ads: adAccountId ? await attempt(ads(adAccountId)) : undefined,
      };
    },
  };
}
