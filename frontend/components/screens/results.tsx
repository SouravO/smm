import Link from "next/link";
import { analyseData, refreshData } from "@/app/b/[businessId]/actions";
import { SubmitButton } from "@/components/submit-button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import type { Finding } from "../../../agents/analyst/run.ts";
import { adStatus } from "@/lib/ad-status";
import type { Report, Snapshot } from "@/lib/results";

const messages: Record<string, string> = {
  refreshed: "Data refreshed.",
  "refresh-failed": "Could not read the accounts. Reconnect Facebook on the Businesses page and try again.",
  analysed: "Analysis ready.",
  "analyse-failed": "The analysis did not finish. The AI service could not be reached or refused the request.",
  "analyse-billing": "The AI project has billing on but no credit. Add credit or turn billing off.",
  "analyse-quota": "Today's free AI limit is used up. It resets within a day; billing removes the limit.",
  "analyse-busy": "The AI service is busy or at its limit. Try again in a few minutes.",
  "analyse-key": "The AI key was rejected. Check it in frontend/.env.local.",
  "analyse-reply": "The AI reply was cut off or unreadable. Press Analyse again.",
};

const count = new Intl.NumberFormat("en-IN");
// Anything Meta did not return is shown as a dash, never as zero.
const figure = (value: unknown) => (typeof value === "number" || typeof value === "string" ? count.format(Number(value)) : "—");
const day = (value: string) => new Date(value).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
const link = (url: unknown) => (typeof url === "string" && url.startsWith("https://") ? url : undefined);

function Findings({ title, items }: { title: string; items: Finding[] }) {
  if (!items.length) return null;
  return (
    <div>
      <h3 className="text-sm font-medium">{title}</h3>
      <ul className="mt-2 space-y-3 text-sm">
        {items.map((item) => (
          <li key={item.point}>
            <p>{item.point}</p>
            <p className="text-muted-foreground">{item.evidence}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function Results({ businessId, snapshot, report, aiProblem, result }: {
  businessId: string;
  snapshot: Snapshot | null;
  report: Report | null;
  aiProblem: string | null;
  result?: string;
}) {
  const page = snapshot?.page;
  const profile = page?.profile;
  const media: Snapshot[] = Array.isArray(page?.instagram) ? page.instagram : [];
  const ads = snapshot?.ads;
  const money = (value: unknown) =>
    value === undefined ? "—" : new Intl.NumberFormat("en-IN", { style: "currency", currency: ads.currency }).format(Number(value));
  const problems = [page?.error, profile?.error, page?.instagram?.error, page?.posts?.error, ads?.error, ads?.ads?.error].filter(Boolean);

  return (
    <div className="space-y-10">
      <div className="space-y-3">
        {result && messages[result] && <p role="status" className="text-sm">{messages[result]}</p>}
        <div className="flex flex-wrap items-center gap-3">
          <form action={refreshData}>
            <input type="hidden" name="businessId" value={businessId} />
            <SubmitButton working="Reading accounts…">Refresh data</SubmitButton>
          </form>
          <form action={analyseData}>
            <input type="hidden" name="businessId" value={businessId} />
            <SubmitButton variant="outline" working="Analysing…" disabled={!snapshot || !!aiProblem}>Analyse</SubmitButton>
          </form>
          <span className="text-xs text-muted-foreground">
            {snapshot ? `Data from ${day(snapshot.pulledAt)}` : "No data yet. Press Refresh data."}{" "}
            <Link href="/businesses" className="underline">Connected accounts</Link>
          </span>
        </div>
        {aiProblem && <p className="text-sm text-muted-foreground">Analysis is off. {aiProblem}</p>}
        {problems.map((problem) => <p key={problem} className="text-sm text-bad">{problem}</p>)}
      </div>

      {report && (
        <section aria-label="Analysis" className="space-y-5 border-t pt-6">
          <h2 className="text-lg font-medium">Analysis</h2>
          <p className="text-sm text-muted-foreground">
            Written by AI on {day(report.createdAt)} from data of {day(report.dataFrom)}. It reads captions and figures, not images. Check it before acting.
          </p>
          <p>{report.summary}</p>
          {report.nextPosts?.length > 0 && (
            <div>
              <h3 className="text-sm font-medium">What to post next</h3>
              <ul className="mt-2 space-y-4 text-sm">
                {report.nextPosts.map((post) => (
                  <li key={post.idea}>
                    <p>{post.idea} <span className="text-muted-foreground">· {post.format}</span></p>
                    <p className="mt-1 max-w-prose border-l pl-3 whitespace-pre-line">{post.caption}</p>
                    <p className="mt-1 text-muted-foreground">{post.why}</p>
                  </li>
                ))}
              </ul>
            </div>
          )}
          <Findings title="Next actions" items={report.actions} />
          <Findings title="What is working" items={report.working} />
          <Findings title="Problems" items={report.problems} />
          {report.missing.length > 0 && <p className="text-sm text-muted-foreground">Still missing: {report.missing.join("; ")}</p>}
        </section>
      )}

      {page && !page.error && (
        <section aria-label="Instagram" className="border-t pt-6">
          <h2 className="text-lg font-medium">{profile?.username ? `@${profile.username}` : page.name}</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Instagram followers {figure(profile?.followers_count)} · posts {figure(profile?.media_count)} · Facebook followers {figure(page.followers)}
          </p>
          {profile?.biography && <p className="mt-2 max-w-prose text-sm whitespace-pre-line">{profile.biography}</p>}
          {media.length > 0 && (
            <Table className="mt-4">
              <TableHeader>
                <TableRow>
                  <TableHead className="pl-0">Latest posts</TableHead>
                  {["Reach", "Views", "Likes", "Comments", "Saved", "Shares"].map((name) => (
                    <TableHead key={name} className="text-right">{name}</TableHead>
                  ))}
                </TableRow>
              </TableHeader>
              <TableBody>
                {media.map((post) => (
                  <TableRow key={post.id}>
                    <TableCell className="max-w-64 truncate pl-0">
                      <a href={link(post.permalink)} target="_blank" rel="noreferrer" className="underline-offset-4 hover:underline">
                        {day(post.timestamp)} · {post.caption?.split("\n")[0] || "No caption"}
                      </a>
                    </TableCell>
                    {[post.insights?.reach, post.insights?.views, post.like_count, post.comments_count, post.insights?.saved, post.insights?.shares].map((value, i) => (
                      <TableCell key={i} className="text-right">{figure(value)}</TableCell>
                    ))}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </section>
      )}

      {Array.isArray(page?.posts) && page.posts.length > 0 && (
        <section aria-label="Facebook posts" className="border-t pt-6">
          <h2 className="text-lg font-medium">Latest Facebook posts</h2>
          <p className="mt-1 text-sm text-muted-foreground">Meta returned no reach or click figures for these.</p>
          <ul className="mt-3 divide-y text-sm">
            {page.posts.map((post: Snapshot) => (
              <li key={post.id} className="truncate py-2">
                <a href={link(post.permalink_url)} target="_blank" rel="noreferrer" className="underline-offset-4 hover:underline">
                  {day(post.created_time)} · {post.message?.split("\n")[0] || "No text"}
                </a>
              </li>
            ))}
          </ul>
        </section>
      )}

      {ads && !ads.error && (
        <section aria-label="Ads" className="border-t pt-6">
          <h2 className="text-lg font-medium">Ads, last 30 days</h2>
          {ads.campaigns.length === 0 ? (
            <p className="mt-2 text-sm text-muted-foreground">No ad results in the 30 days before {day(snapshot!.pulledAt)}. Press Refresh data for newer ones.</p>
          ) : (
            <Table className="mt-4">
              <TableHeader>
                <TableRow>
                  <TableHead className="pl-0">Campaign</TableHead>
                  {["Spend", "Reach", "Impressions", "Clicks"].map((name) => (
                    <TableHead key={name} className="text-right">{name}</TableHead>
                  ))}
                </TableRow>
              </TableHeader>
              <TableBody>
                {ads.campaigns.map((campaign: Snapshot) => (
                  <TableRow key={campaign.campaign_id}>
                    <TableCell className="pl-0">{campaign.campaign_name}</TableCell>
                    <TableCell className="text-right">{money(campaign.spend)}</TableCell>
                    <TableCell className="text-right">{figure(campaign.reach)}</TableCell>
                    <TableCell className="text-right">{figure(campaign.impressions)}</TableCell>
                    <TableCell className="text-right">{figure(campaign.clicks)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
          {Array.isArray(ads.ads) && ads.ads.length > 0 && (
            <div className="mt-6">
              <h3 className="text-sm font-medium">Status of each ad, on {day(snapshot!.pulledAt)}</h3>
              <ul className="mt-2 divide-y text-sm">
                {ads.ads.map((ad: Snapshot) => {
                  const { status, reason } = adStatus(ad, snapshot!.pulledAt);
                  return (
                    <li key={ad.id} className="py-2">
                      <p>{ad.campaign?.name ?? ad.name} · <span className={status === "Rejected" ? "text-bad" : "text-muted-foreground"}>{status}</span></p>
                      {reason && <p className="mt-1 max-w-prose text-muted-foreground">{reason}</p>}
                    </li>
                  );
                })}
              </ul>
            </div>
          )}
        </section>
      )}
    </div>
  );
}
