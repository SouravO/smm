// Rows in Supabase, in the same shapes the app used in its JSON files. Server code only.
// supabase-js reports failures in `error` rather than throwing: always throw, or an outage looks like "no data".
import type { Business } from "./businesses.ts";

type Db = any; // the Supabase client; typed loosely so tests can pass a stand-in

function check<T>({ data, error }: { data: T; error: { message: string } | null }) {
  if (error) throw new Error(`Database: ${error.message}`);
  return data;
}

export async function readBusinessRows(db: Db): Promise<Business[]> {
  const rows: any[] = check(await db.from("businesses").select("id,name,page_id,ad_account_id,brief").order("created_at").order("id"));
  // The database returns null for "none"; the app compares with a missing value.
  return rows.map((row) => ({
    id: row.id,
    name: row.name,
    ...(row.page_id && { pageId: row.page_id }),
    ...(row.ad_account_id && { adAccountId: row.ad_account_id }),
    ...(row.brief && { brief: row.brief }),
  }));
}

export async function writeBusinessRows(db: Db, list: Business[]) {
  check(
    await db.from("businesses").upsert(
      list.map((b) => ({ id: b.id, name: b.name, page_id: b.pageId ?? null, ad_account_id: b.adAccountId ?? null, brief: b.brief ?? null })),
    ),
  );
}

export async function readDocument(db: Db, business: string, name: string) {
  const row: any = check(await db.from("business_documents").select("value").eq("business_id", business).eq("name", name).maybeSingle());
  return row?.value ?? null;
}

export async function writeDocument(db: Db, business: string, name: string, value: unknown) {
  check(await db.from("business_documents").upsert({ business_id: business, name, value, updated_at: new Date().toISOString() }));
}

export async function readConnectionRows(db: Db): Promise<{ token: string; details: Record<string, any> }[]> {
  return check(await db.from("meta_connections").select("token,details").order("user_id"));
}

export async function writeConnectionRow(db: Db, userId: string, token: string, details: unknown) {
  check(await db.from("meta_connections").upsert({ user_id: userId, token, details }));
}

// A real delete: "Disconnect" must not leave the token behind.
export async function deleteConnectionRow(db: Db, userId: string) {
  check(await db.from("meta_connections").delete().eq("user_id", userId));
}
