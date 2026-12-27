// "Connect Facebook": read-only Meta login. Server code only; tokens never go to the browser.
// Meta takes tokens and the app secret in the URL, so URLs must never be logged.
//
// shortcut: local development only, behind the dummy login, with tokens in a plain
// local file. Before deploying: real sign-in (M3) and encrypted per-business storage (M13).
import { dataFile, readList, writeList } from "./store.ts";

export const ORIGIN = "http://localhost:3000";
const REDIRECT_URI = `${ORIGIN}/meta/callback`;
const GRAPH = "https://graph.facebook.com/v27.0/";
const SCOPES = "ads_read,pages_show_list,pages_read_engagement,instagram_basic,instagram_manage_insights";
const FILE = dataFile("meta-connections.json");

export type Connection = {
  userId: string;
  name: string;
  token: string;
  expiresAt: string | null;
  missing: string[];
  pages: { id: string; name: string; instagram?: string }[];
  adAccounts: { id: string; name: string; currency: string }[];
};

export function config(env: Record<string, string | undefined> = process.env) {
  const { META_APP_ID: appId, META_APP_SECRET: secret, META_LOGIN_CONFIG_ID: configId, NODE_ENV } = env;
  return NODE_ENV !== "production" && appId && secret ? { appId, secret, configId } : null;
}
type Config = NonNullable<ReturnType<typeof config>>;

export function loginUrl({ appId, configId }: Config, state: string) {
  const url = new URL("https://www.facebook.com/v27.0/dialog/oauth");
  url.search = new URLSearchParams({
    client_id: appId,
    redirect_uri: REDIRECT_URI,
    state,
    response_type: "code",
    // Facebook Login for Business apps may require a configuration in place of scopes.
    ...(configId ? { config_id: configId } : { scope: SCOPES }),
  }).toString();
  return url.href;
}

export async function connect({ appId, secret }: Config, code: string, fetchFn = fetch): Promise<Connection> {
  async function get(route: string, params: Record<string, string>): Promise<any> {
    const url = new URL(route, GRAPH);
    url.search = new URLSearchParams(params).toString();
    const reply = await fetchFn(url, { cache: "no-store", signal: AbortSignal.timeout(30_000) });
    const body: any = await reply.json().catch(() => ({}));
    if (!reply.ok) throw new Error(`Meta ${route} failed (${reply.status}): ${body.error?.message ?? "no message"}`);
    return body;
  }

  const app = { client_id: appId, client_secret: secret };
  const short = await get("oauth/access_token", { ...app, redirect_uri: REDIRECT_URI, code });
  const long = await get("oauth/access_token", { ...app, grant_type: "fb_exchange_token", fb_exchange_token: short.access_token });
  const token: string = long.access_token;

  // shortcut: first 100 of each; follow paging cursors if one login ever has more.
  const list = async (route: string, fields: string) =>
    (await get(route, { fields, limit: "100", access_token: token })).data as any[];
  const me = await get("me", { fields: "id,name", access_token: token });
  // Permissions first: asking for something that was declined makes Meta fail the call.
  const granted = (await list("me/permissions", "permission,status"))
    .filter((p) => p.status === "granted")
    .map((p) => p.permission);
  const pageFields = granted.includes("instagram_basic") ? "id,name,instagram_business_account{username}" : "id,name";
  const pages = granted.includes("pages_show_list") ? await list("me/accounts", pageFields) : [];
  // Meta leaves Pages held by a business portfolio out of me/accounts, so read the other shared ones by ID.
  if (granted.includes("pages_show_list")) {
    const { data } = await get("debug_token", { input_token: token, access_token: `${appId}|${secret}` });
    const shared: string[] = data.granular_scopes?.find((g: any) => g.scope === "pages_show_list")?.target_ids ?? [];
    for (const id of shared.filter((id) => !pages.some((p) => p.id === id))) {
      pages.push(await get(id, { fields: pageFields, access_token: token }));
    }
  }
  const adAccounts = granted.includes("ads_read") ? await list("me/adaccounts", "id,name,currency") : [];

  return {
    userId: me.id,
    name: me.name,
    token,
    expiresAt: long.expires_in ? new Date(Date.now() + long.expires_in * 1000).toISOString() : null,
    missing: SCOPES.split(",").filter((scope) => !granted.includes(scope)),
    pages: pages.map((p) => ({ id: p.id, name: p.name, instagram: p.instagram_business_account?.username })),
    adAccounts: adAccounts.map(({ id, name, currency }) => ({ id, name, currency })),
  };
}

export const readConnections = (file = FILE) => readList<Connection>(file);

// One entry per Facebook login, so several logins can be connected side by side.
export async function saveConnection(connection: Connection, file = FILE) {
  const others = (await readConnections(file)).filter((c) => c.userId !== connection.userId);
  await writeList(file, [...others, connection]);
}

export async function removeConnection(userId: string, file = FILE) {
  await writeList(file, (await readConnections(file)).filter((c) => c.userId !== userId));
}
