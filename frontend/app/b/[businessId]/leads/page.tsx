import { connection } from "next/server";
import { Suspense } from "react";
import { add, remove, update } from "@/app/b/[businessId]/leads/actions";
import { PageHeader } from "@/components/page-header";
import { OverviewSkeleton } from "@/components/screens/overview";
import { SubmitButton } from "@/components/submit-button";
import { readBusinesses } from "@/lib/businesses";
import { readLeads, SOURCES, STATUSES } from "@/lib/leads";

export default function Page(props: PageProps<"/b/[businessId]/leads">) {
  return (
    <Suspense fallback={<OverviewSkeleton />}>
      <Leads {...props} />
    </Suspense>
  );
}

const input = "mt-1 w-full rounded-md border bg-background px-3 py-2 text-sm";
const day = (value: string) => new Date(value).toLocaleDateString("en-IN", { day: "numeric", month: "short", timeZone: "Asia/Kolkata" });

async function Leads({ params, searchParams }: PageProps<"/b/[businessId]/leads">) {
  await connection();
  const { businessId } = await params;
  const { error } = await searchParams;
  const business = (await readBusinesses()).find((b) => b.id === businessId);
  if (!business) return null;
  const leads = await readLeads(businessId);
  const hidden = <input type="hidden" name="businessId" value={businessId} />;

  return (
    <>
      <PageHeader title="Leads" description="People who contacted you. Add them from your Instagram or WhatsApp messages." />
      <div className="space-y-10">
        <form action={add} className="grid max-w-2xl gap-4 border-t pt-6 sm:grid-cols-2">
          {hidden}
          {error && <p role="status" className="text-sm sm:col-span-2">Enter a name.</p>}
          <label className="block text-sm">
            Name
            <input name="name" required maxLength={100} className={input} />
          </label>
          <label className="block text-sm">
            Phone or Instagram name
            <input name="contact" maxLength={100} className={input} />
          </label>
          <label className="block text-sm">
            Job or product they asked about
            <input name="about" maxLength={100} placeholder="Project Manager" className={input} />
          </label>
          <label className="block text-sm">
            Where they came from
            <select name="source" className={input}>
              {Object.entries(SOURCES).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
            </select>
          </label>
          <div><SubmitButton working="Adding…">Add lead</SubmitButton></div>
        </form>

        <section aria-label="Your leads" className="border-t pt-6">
          <h2 className="text-lg font-medium">{leads.length} {leads.length === 1 ? "lead" : "leads"}</h2>
          <ul className="mt-3 divide-y text-sm">
            {leads.map((lead) => (
              <li key={lead.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                <div>
                  <p>{lead.name}{lead.contact && ` · ${lead.contact}`}</p>
                  <p className="text-muted-foreground">{[lead.about, SOURCES[lead.source], day(lead.addedAt)].filter(Boolean).join(" · ")}</p>
                </div>
                <div className="flex items-center gap-3">
                  <form action={update} className="flex items-center gap-2">
                    {hidden}
                    <input type="hidden" name="id" value={lead.id} />
                    <select name="status" aria-label={`Status of ${lead.name}`} defaultValue={lead.status} key={lead.status} className="rounded-md border bg-background px-2 py-1.5">
                      {Object.entries(STATUSES).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
                    </select>
                    <SubmitButton variant="outline" working="Saving…">Save</SubmitButton>
                  </form>
                  <details>
                    <summary className="cursor-pointer text-muted-foreground">Delete</summary>
                    <form action={remove} className="mt-2">
                      {hidden}
                      <input type="hidden" name="id" value={lead.id} />
                      <SubmitButton variant="outline" working="Deleting…">Delete for good</SubmitButton>
                    </form>
                  </details>
                </div>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </>
  );
}
