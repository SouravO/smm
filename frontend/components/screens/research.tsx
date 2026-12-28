import { runResearch } from "@/app/b/[businessId]/research/actions";
import { PageHeader } from "@/components/page-header";
import { SubmitButton } from "@/components/submit-button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import type { Cited, Stats } from "../../../agents/researcher/run.ts";
import type { Business } from "@/lib/businesses";
import type { Comparison, ResearchReport } from "@/lib/research";

const messages: Record<string, string> = {
  saved: "Saved. Add at least one competitor's Instagram name to compare.",
  analysed: "Research ready.",
  "read-failed": "No competitor could be read. Check the names: only public business or creator accounts work. If they are right, reconnect Facebook on the Businesses page.",
  "analyse-failed": "Competitor figures were read, but the AI research did not finish.",
  "analyse-billing": "Competitor figures were read. The AI project has billing on but no credit.",
  "analyse-quota": "Today's free AI limit is used up. It resets within a day; billing removes the limit.",
  "analyse-busy": "Competitor figures were read. The AI service is busy or at its limit; try again in a few minutes.",
  "analyse-key": "Competitor figures were read. The AI key was rejected.",
  "analyse-reply": "Competitor figures were read. The AI reply was cut off or unreadable; run it again.",
};

const fields = [
  ["sells", "What you sell"],
  ["area", "Area you serve"],
  ["customer", "Ideal customer"],
  ["goal", "Goal"],
] as const;

const count = new Intl.NumberFormat("en-IN");
const figure = (value: number | null | undefined) => (typeof value === "number" ? count.format(value) : "—");
const day = (value: string) => new Date(value).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
const instagram = (url: string | undefined) => (url?.startsWith("https://www.instagram.com/") ? url : undefined);
const input = "mt-1 w-full rounded-md border bg-transparent px-3 py-2 text-sm";

function Items({ title, note, items }: { title: string; note?: string; items: Cited[] }) {
  if (!items.length) return null;
  return (
    <div>
      <h3 className="text-sm font-medium">{title}</h3>
      {note && <p className="text-sm text-muted-foreground">{note}</p>}
      <ul className="mt-2 space-y-3 text-sm">
        {items.map((item) => (
          <li key={item.point}>
            <p>{item.point}</p>
            <p className="text-muted-foreground">
              {item.evidence}{" "}
              {item.sources.map((source, i) => (
                <a key={source} href={instagram(source)} target="_blank" rel="noreferrer" className="mr-2 underline underline-offset-4">
                  post {i + 1}
                </a>
              ))}
            </p>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function ResearchScreen({ business, comparison, report, aiProblem, result }: {
  business: Business;
  comparison: Comparison | null;
  report: ResearchReport | null;
  aiProblem: string | null;
  result?: string;
}) {
  const brief = business.brief;
  const rows: (Stats & { mine?: boolean })[] = comparison
    ? [...(comparison.own ? [{ ...comparison.own, mine: true }] : []), ...comparison.accounts]
    : [];

  return (
    <>
      <PageHeader title="Research" description="How your Instagram compares with competitors you name" />
      <div className="space-y-10">
        <form action={runResearch} className="max-w-xl space-y-3 border-t pt-6">
          {result && messages[result] && <p role="status" className="text-sm">{messages[result]}</p>}
          {brief?.guessed && (
            <div className="space-y-1 text-sm">
              <p>These are unconfirmed guesses. Correct them before relying on the results.</p>
              <label className="flex items-center gap-2">
                <input type="checkbox" name="checked" /> I have checked these details and competitors
              </label>
            </div>
          )}
          <input type="hidden" name="businessId" value={business.id} />
          {fields.map(([name, label]) => (
            <label key={name} className="block text-sm">
              {label}
              <input name={name} defaultValue={brief?.[name]} maxLength={300} className={input} />
            </label>
          ))}
          <label className="block text-sm">
            Competitors (up to 5 Instagram names or links)
            <textarea name="competitors" rows={3} defaultValue={brief?.competitors.join("\n")} className={input} />
          </label>
          <SubmitButton working="Researching… this takes a few minutes">Save and research</SubmitButton>
          {aiProblem && <p className="text-sm text-muted-foreground">AI research is off. {aiProblem}</p>}
        </form>

        {comparison && (
          <section aria-label="Comparison" className="border-t pt-6">
            <h2 className="text-lg font-medium">Comparison</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Public Instagram figures read on {day(comparison.pulledAt)}, from each account&apos;s latest 25 posts.
              {comparison.ownPulledAt && ` Your row is from your data of ${day(comparison.ownPulledAt)}.`}
            </p>
            <Table className="mt-4">
              <TableHeader>
                <TableRow>
                  <TableHead className="pl-0">Account</TableHead>
                  {["Followers", "Posts, 30 days", "Avg likes", "Avg comments"].map((name) => (
                    <TableHead key={name} className="text-right">{name}</TableHead>
                  ))}
                  <TableHead>Formats</TableHead>
                  <TableHead>Best post</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {rows.map((row) => (
                  <TableRow key={row.username}>
                    <TableCell className="pl-0">@{row.username}{row.mine && " (you)"}</TableCell>
                    {row.error ? (
                      <TableCell colSpan={6} className="text-muted-foreground">Could not be read. Check the name and that it is a business or creator account.</TableCell>
                    ) : (
                      <>
                        {[row.followers, row.postsLast30Days, row.averageLikes, row.averageComments].map((value, i) => (
                          <TableCell key={i} className="text-right">{figure(value)}{i === 1 && row.moreRecentPossible && "+"}</TableCell>
                        ))}
                        <TableCell>{Object.entries(row.formats).map(([name, n]) => `${n} ${name}`).join(", ") || "—"}</TableCell>
                        <TableCell>
                          {row.topPost ? <a href={instagram(row.topPost)} target="_blank" rel="noreferrer" className="underline underline-offset-4">Open</a> : "—"}
                        </TableCell>
                      </>
                    )}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </section>
        )}

        {report && (
          <section aria-label="Findings" className="space-y-5 border-t pt-6">
            <h2 className="text-lg font-medium">Findings</h2>
            <p className="text-sm text-muted-foreground">
              Written by AI on {day(report.createdAt)} from data of {day(report.dataFrom)}. It reads captions, likes and comments only. Check it before acting.
            </p>
            {report.dataFrom !== comparison?.pulledAt && (
              <p className="text-sm text-bad">These findings are from an earlier run and may not match the table above. Run the research again.</p>
            )}
            <p>{report.summary}</p>
            <Items title="What the posts show" items={report.seen} />
            <Items title="Ideas to test" note="Guesses, not proven results." items={report.tryNext} />
            {report.missing.length > 0 && <p className="text-sm text-muted-foreground">Still missing: {report.missing.join("; ")}</p>}
          </section>
        )}
      </div>
    </>
  );
}
