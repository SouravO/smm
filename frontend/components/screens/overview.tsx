import Link from "next/link";
import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { WeeklyChart } from "@/components/weekly-chart";
import { costPer, type Overview, PERIOD_WEEKS, summarize } from "@/lib/metrics";

const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });
const usdCents = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });
const count = new Intl.NumberFormat("en-US");
const percent = new Intl.NumberFormat("en-US", { style: "percent", maximumFractionDigits: 1, signDisplay: "exceptZero" });

const supporting = [
  { key: "acquisitionCost", label: "Acquisition cost", note: "Lower is better", format: usdCents, lowerIsBetter: true },
  { key: "conversions", label: "Conversions", note: "", format: count, lowerIsBetter: false },
  { key: "revenue", label: "Revenue", note: "", format: usd, lowerIsBetter: false },
] as const;

function Change({ change, lowerIsBetter }: { change: number | null; lowerIsBetter: boolean }) {
  if (change === null) return <span className="text-muted-foreground">No earlier data</span>;
  if (change === 0) return <span className="text-muted-foreground">No change</span>;
  const better = change < 0 === lowerIsBetter;
  return (
    <span className={`${better ? "text-good" : "text-bad"}`}>
      {percent.format(change)} {better ? "better" : "worse"}
    </span>
  );
}

function SectionTitle({ title, href, link }: { title: string; href: string; link: string }) {
  return (
    <div className="mb-3 flex items-baseline justify-between gap-4">
      <h2 className="text-sm font-medium">{title}</h2>
      <Link href={href} className="text-xs text-muted-foreground underline-offset-4 hover:text-foreground hover:underline">
        {link}
      </Link>
    </div>
  );
}

export function OverviewScreen({ businessId, data }: { businessId: string; data?: Overview }) {
  if (!data) {
    return (
      <>
        <PageHeader title="Overview" description={`Last ${PERIOD_WEEKS} weeks vs previous ${PERIOD_WEEKS}`} />
        <p className="border-t pt-6 text-sm text-muted-foreground">
          No data yet. Results are not pulled into this screen. <Link href="/businesses" className="underline">Check connected accounts</Link>.
        </p>
      </>
    );
  }
  const base = `/b/${businessId}`;
  const leads = summarize(data.weeks, "leads");

  return (
    <>
      <PageHeader title="Overview" description={`Last ${PERIOD_WEEKS} weeks vs previous ${PERIOD_WEEKS}`} />

      <section aria-label="Qualified leads">
        <p className="text-sm text-muted-foreground">Qualified leads</p>
        <p className="mt-1 flex items-baseline gap-3">
          <span className="text-6xl font-medium tracking-tighter">{count.format(leads.value!)}</span>
          <span className="text-sm">
            <Change change={leads.change} lowerIsBetter={false} />
          </span>
        </p>
        <div className="mt-6">
          <WeeklyChart key={businessId} values={data.weeks.map((week) => week.leads)} current={PERIOD_WEEKS} unit="leads" />
        </div>
      </section>

      <dl className="mt-10 grid divide-y border-y sm:grid-cols-3 sm:divide-x sm:divide-y-0">
        {supporting.map(({ key, label, note, format, lowerIsBetter }) => {
          const { value, change } = summarize(data.weeks, key);
          return (
            <div key={key} className="py-5 sm:px-6 sm:first:pl-0">
              <dt className="text-sm text-muted-foreground">{label}</dt>
              <dd className="mt-1 text-3xl font-medium tracking-tight">
                {value === null ? "—" : format.format(value)}
              </dd>
              <dd className="mt-1 text-xs">
                <Change change={change} lowerIsBetter={lowerIsBetter} />
                {note && <span className="text-muted-foreground"> · {note}</span>}
              </dd>
            </div>
          );
        })}
      </dl>

      <div className="mt-10 grid gap-10 xl:grid-cols-3">
        <section className="min-w-0 xl:col-span-2">
          <SectionTitle title="Campaigns" href={`${base}/campaigns`} link="View campaigns" />
          {data.campaigns.length === 0 ? (
            <p className="border-t pt-4 text-sm text-muted-foreground">No campaigns yet.</p>
          ) : (
            <Table className="border-t">
              <TableHeader>
                <TableRow className="text-xs *:font-normal *:text-muted-foreground">
                  <TableHead className="pl-0">Campaign</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Spend</TableHead>
                  <TableHead className="text-right">Leads</TableHead>
                  <TableHead className="pr-0 text-right">Cost per lead</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.campaigns.map((campaign) => {
                  const cost = costPer(campaign.spend, campaign.leads);
                  return (
                    <TableRow key={campaign.name}>
                      <TableCell className="py-3 pl-0 font-medium">{campaign.name}</TableCell>
                      <TableCell>
                        <span className="flex items-center gap-2">
                          <i aria-hidden className={`size-1.5 rounded-full ${campaign.status === "Active" ? "bg-brand" : "bg-chart-previous"}`} />
                          {campaign.status}
                        </span>
                      </TableCell>
                      <TableCell className="text-right">{usd.format(campaign.spend)}</TableCell>
                      <TableCell className="text-right">{count.format(campaign.leads)}</TableCell>
                      <TableCell className="pr-0 text-right">{cost === null ? "—" : usdCents.format(cost)}</TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          )}
        </section>

        <section>
          <SectionTitle title="Waiting for approval" href={`${base}/approvals`} link="View all" />
          {data.approvals.length === 0 ? (
            <p className="border-t pt-4 text-sm text-muted-foreground">Nothing is waiting for you.</p>
          ) : (
            <>
              <ul className="divide-y border-y text-sm">
                {data.approvals.map((approval) => (
                  <li key={approval.title} className="py-4">
                    <p className="font-medium">{approval.title}</p>
                    <p className="mt-0.5 text-muted-foreground">{approval.kind} · {approval.detail}</p>
                    <div className="mt-3 flex gap-2">
                      <Button size="sm" variant="outline" disabled>Approve</Button>
                      <Button size="sm" variant="ghost" disabled>Reject</Button>
                    </div>
                  </li>
                ))}
              </ul>
              <p className="mt-3 text-xs text-muted-foreground">Approval is not built yet.</p>
            </>
          )}
        </section>
      </div>
    </>
  );
}

export function OverviewSkeleton() {
  return (
    <div role="status" className="animate-pulse">
      <span className="sr-only">Loading overview</span>
      <div className="mb-10 h-11 w-52 bg-muted" />
      <div className="h-72 bg-muted" />
      <div className="mt-10 h-24 bg-muted" />
    </div>
  );
}
