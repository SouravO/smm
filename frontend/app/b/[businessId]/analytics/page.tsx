import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { PageHeader } from "@/components/page-header";
import { OverviewSkeleton } from "@/components/screens/overview";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { adToken } from "@/lib/ad-token";
import { adHistory, type Figures } from "@/lib/ads";
import { readBusinesses } from "@/lib/businesses";
import { adLeads, readLeads } from "@/lib/leads";
import { readConnections } from "@/lib/meta";

export default function Page(props: PageProps<"/b/[businessId]/analytics">) {
  return (
    <Suspense fallback={<OverviewSkeleton />}>
      <Analytics {...props} />
    </Suspense>
  );
}

const rupees = (value: number) => `₹${value.toLocaleString("en-IN", { maximumFractionDigits: 2 })}`;
const per = (spend: number, count: number) => (count ? rupees(spend / count) : "—");
const date = (value: string) => new Date(value).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });

async function Analytics({ params }: PageProps<"/b/[businessId]/analytics">) {
  await connection();
  const { businessId } = await params;
  const business = (await readBusinesses()).find((b) => b.id === businessId);
  if (!business) return null;
  const token = adToken(business, await readConnections());
  let history: Awaited<ReturnType<typeof adHistory>> | null = null;
  let problem = "";
  if (token) {
    try {
      history = await adHistory(token, business.adAccountId!);
    } catch (error) {
      problem = `Meta could not be read: ${(error as Error).message}`;
    }
  }
  const total: Figures | null = history?.total ?? null;
  const leads = adLeads(await readLeads(businessId));

  return (
    <>
      <PageHeader title="Analytics" description="Your ads over the last 90 days, read from Meta now. Spend is before tax." />
      <div className="space-y-8 border-t pt-6">
        {!token && (
          <p className="text-sm">
            Connect Facebook and choose this business’s Page and ad account on the <Link href="/businesses" className="underline">Businesses page</Link>.
          </p>
        )}
        {problem && <p className="text-sm text-bad">{problem}</p>}
        {token && !problem && !total && <p className="text-sm text-muted-foreground">No ad has been shown in the last 90 days.</p>}
        {history && total && (
          <>
            <dl className="grid grid-cols-2 gap-6 md:grid-cols-3">
              {[
                ["Spent", rupees(total.spend)],
                ["People reached", total.reach.toLocaleString("en-IN")],
                ["Clicks", total.clicks.toLocaleString("en-IN")],
                ["Cost per click", per(total.spend, total.clicks)],
                ["Conversations started", total.conversations.toLocaleString("en-IN")],
                ["Cost per conversation", per(total.spend, total.conversations)],
                ["Leads from ads", leads.toLocaleString("en-IN")],
                ["Cost per lead", per(total.spend, leads)],
              ].map(([label, value]) => (
                <div key={label}>
                  <dt className="text-sm text-muted-foreground">{label}</dt>
                  <dd className="text-2xl font-medium">{value}</dd>
                </div>
              ))}
            </dl>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="pl-0">Day</TableHead>
                  {["Spent", "Reached", "Views", "Clicks", "Conversations"].map((name) => (
                    <TableHead key={name} className="text-right">{name}</TableHead>
                  ))}
                </TableRow>
              </TableHeader>
              <TableBody>
                {history.days.map((day) => (
                  <TableRow key={day.date}>
                    <TableCell className="pl-0">{date(day.date)}</TableCell>
                    {[rupees(day.spend), day.reach, day.impressions, day.clicks, day.conversations].map((value, i) => (
                      <TableCell key={i} className="text-right">{value}</TableCell>
                    ))}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
            <p className="text-sm text-muted-foreground">
              Leads are the people you add on the <Link href={`/b/${businessId}/leads`} className="underline">Leads screen</Link> with “Ad” as the source, except those marked not a fit.
            </p>
          </>
        )}
      </div>
    </>
  );
}
