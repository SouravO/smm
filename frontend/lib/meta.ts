// "Connect Facebook": Meta login. The token can create and change ads (ads_management). Server code only; tokens never go to the browser.
// Meta takes tokens and the app secret in the URL, so URLs must never be logged.
//
// Tokens are encrypted when TOKEN_KEY is set, and kept in the database when Supabase is on.
import { usesSupabase } from "./auth.ts";
import { seal, unseal } from "./secret.ts";
import { database, dataFile, readList, writeList } from "./store.ts";

// The address people open the app at. Meta sends them back to it after login.
export const ORIGIN = (process.env.APP_URL || "http://localhost:3000").replace(/\/$/, "");
const REDIRECT_URI = `${ORIGIN}/meta/callback`;
const GRAPH = "https://graph.facebook.com/v27.0/";
const SCOPES = "ads_management,ads_read,pages_show_list,pages_read_engagement,instagram_basic,instagram_manage_insights";
export const CONNECTIONS_FILE = dataFile("meta-connections.json");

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
  // Online, no login is offered unless its token can be stored encrypted.
  const safe = NODE_ENV !== "production" || env.TOKEN_KEY;
  return safe && appId && secret ? { appId, secret, configId } : null;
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

// Only the app's own list goes to the database; tests pass their own files.
const inDatabase = (file: string) => file === CONNECTIONS_FILE && usesSupabase();

export async function readConnections(file = CONNECTIONS_FILE): Promise<Connection[]> {
  if (inDatabase(file)) {
    const { db, readConnectionRows } = await database();
    return (await readConnectionRows(db)).map((row) => ({ ...(row.details as Connection), token: unseal(row.token) }));
  }
  return (await readList<Connection>(file)).map((c) => ({ ...c, token: unseal(c.token) }));
}

const sealed = (c: Connection) => ({ ...c, token: process.env.TOKEN_KEY ? seal(c.token) : c.token });

// One entry per Facebook login, so several logins can be connected side by side.
export async function saveConnection(connection: Connection, file = CONNECTIONS_FILE) {
  if (inDatabase(file)) {
    const { db, writeConnectionRow } = await database();
    const { token, ...details } = connection;
    return writeConnectionRow(db, connection.userId, seal(token), details);
  }
  const others = (await readConnections(file)).filter((c) => c.userId !== connection.userId);
  await writeList(file, [...others, connection].map(sealed));
}

export async function removeConnection(userId: string, file = CONNECTIONS_FILE) {
  if (inDatabase(file)) {
    const { db, deleteConnectionRow } = await database();
    return deleteConnectionRow(db, userId);
  }
  await writeList(file, (await readConnections(file)).filter((c) => c.userId !== userId).map(sealed));
}
