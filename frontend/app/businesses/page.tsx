import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { connectMeta, disconnectMeta } from "@/app/meta/actions";
import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { readBusinesses } from "@/lib/businesses";
import { config, readConnections } from "@/lib/meta";
import { canImport } from "@/lib/import";
import { requireSignIn } from "@/lib/session";
import { add, assign, importData } from "./actions";

const messages: Record<string, string> = {
  connected: "Facebook connected.",
  cancelled: "You cancelled the Facebook login. Nothing changed.",
  failed: "Could not connect. The reason is in the terminal running the app.",
  saved: "Saved.",
  name: "Enter a name that is not already used.",
  taken: "That Page or ad account already belongs to another business.",
  imported: "Copied to the database. Every copy matches the file on this computer.",
  "import-failed": "The copy did not finish or did not match. Your files are unchanged; the reason is in the terminal.",
};
const muted = "text-sm text-muted-foreground";
const field = "mt-1 block w-full rounded-md border bg-background px-2 py-1.5 text-sm";

export default function Page({ searchParams }: PageProps<"/businesses">) {
  return (
    <main className="mx-auto max-w-3xl px-4 py-10">
      <Link href="/" className={`${muted} hover:text-foreground`}>← Dashboard</Link>
      <div className="mt-4">
        <PageHeader title="Businesses" description="Add your businesses and choose which accounts belong to each." />
      </div>
      <Suspense fallback={<p className={muted}>Loading…</p>}>
        <Content searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

async function Content({ searchParams }: Pick<PageProps<"/businesses">, "searchParams">) {
  await connection(); // both files change while the app runs
  await requireSignIn(); // the Facebook logins are a local file, outside the database rules
  const query = await searchParams;
  const [businesses, connections] = await Promise.all([readBusinesses(), readConnections()]);
  // Two logins can share the same account, so list each ID once.
  const unique = <T extends { id: string }>(list: T[]) => [...new Map(list.map((item) => [item.id, item])).values()];
  const pages = unique(connections.flatMap((c) => c.pages));
  const adAccounts = unique(connections.flatMap((c) => c.adAccounts));
  const key = [query.meta, query.error, query.saved && "saved", query.copy].find((v) => typeof v === "string");

  return (
    <div className="flex flex-col gap-8">
      {typeof key === "string" && messages[key] && <p role="status" className="text-sm">{messages[key]}</p>}

      <section className="border-t pt-6">
        {businesses.length === 0 && <p className={muted}>No businesses yet. Add your first one below.</p>}
        {(await canImport(businesses)) && (
          <form action={importData} className="my-4">
            <Button type="submit">Copy the data from this computer</Button>
            <p className={`mt-2 ${muted}`}>Uploads your businesses and saved results to Supabase. The Facebook login stays here.</p>
          </form>
        )}
        {businesses.map((business) => (
          <form key={`${business.id}-${business.pageId}-${business.adAccountId}`} action={assign} className="mb-6 border-b pb-6">
            <input type="hidden" name="id" value={business.id} />
            <h2 className="font-semibold">
              <Link href={`/b/${business.id}`} className="hover:underline">{business.name}</Link>
            </h2>
            {!business.pageId && !business.adAccountId && <p className={muted}>Not connected</p>}
            <div className="mt-2 grid gap-3 sm:grid-cols-2">
              <label className="text-sm">
                Facebook Page and Instagram
                <select name="pageId" defaultValue={business.pageId ?? ""} className={field}>
                  <option value="">None</option>
                  {business.pageId && !pages.some((p) => p.id === business.pageId) && (
                    <option value={business.pageId}>No longer shared. Reconnect Facebook.</option>
                  )}
                  {pages.map((p) => (
                    <option key={p.id} value={p.id}>{p.name}{p.instagram && ` · @${p.instagram}`}</option>
                  ))}
                </select>
              </label>
              <label className="text-sm">
                Ad account
                <select name="adAccountId" defaultValue={business.adAccountId ?? ""} className={field}>
                  <option value="">None</option>
                  {business.adAccountId && !adAccounts.some((a) => a.id === business.adAccountId) && (
                    <option value={business.adAccountId}>No longer shared. Reconnect Facebook.</option>
                  )}
                  {adAccounts.map((a) => <option key={a.id} value={a.id}>{a.name} ({a.currency})</option>)}
                </select>
              </label>
            </div>
            <Button type="submit" variant="outline" size="sm" className="mt-3">Save {business.name}</Button>
          </form>
        ))}
        <form action={add} className="flex items-end gap-3">
          <label className="flex-1 text-sm">
            New business name
            <input name="name" required maxLength={60} className={field} />
          </label>
          <Button type="submit">Add business</Button>
        </form>
      </section>

      <section className="border-t pt-6">
        <h2 className="font-semibold">Facebook logins</h2>
        <p className={muted}>
          Lets the app read results and create or change ads. To add a new company: Connect Facebook → Edit settings (not Continue) → current Pages only → tick the
          new Page and its Instagram, keeping the others ticked.
        </p>
        {connections.map((c) => (
          <form key={c.userId} action={disconnectMeta} className="mt-4 text-sm">
            <input type="hidden" name="userId" value={c.userId} />
            <p className="font-medium">{c.name}</p>
            <p className={muted}>
              {c.pages.length} Pages, {c.adAccounts.length} ad accounts
              {c.expiresAt && `. Access ends ${new Date(c.expiresAt).toLocaleDateString("en-GB", { dateStyle: "medium" })}`}
              {c.missing.length > 0 && `. Not granted: ${c.missing.join(", ")}`}
            </p>
            <Button type="submit" variant="ghost" size="sm" className="mt-1">Disconnect {c.name}</Button>
          </form>
        ))}
        {config() ? (
          <form action={connectMeta} className="mt-4">
            <Button type="submit" variant={connections.length ? "outline" : "default"}>Connect Facebook</Button>
            <p className={`mt-2 ${muted}`}>Disconnect removes the token from this computer. To revoke it, remove the app in Facebook under Business integrations.</p>
          </form>
        ) : (
          <p className={`mt-4 ${muted}`}>Not set up: add META_APP_ID and META_APP_SECRET to frontend/.env.local and restart.</p>
        )}
      </section>
    </div>
  );
}
