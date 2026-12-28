import Link from "next/link";
import { planWeek } from "@/app/b/[businessId]/calendar/actions";
import { PageHeader } from "@/components/page-header";
import { SubmitButton } from "@/components/submit-button";
import type { PlanInput, SavedPlan } from "@/lib/plan";

const messages: Record<string, string> = {
  planned: "Plan ready.",
  "no-data": "Press Refresh data on the Overview first.",
  "analyse-failed": "The plan did not finish. The AI service could not be reached or refused the request.",
  "analyse-billing": "The AI project has billing on but no credit. Add credit or turn billing off.",
  "analyse-quota": "Today's free AI limit is used up. It resets within a day; billing removes the limit.",
  "analyse-busy": "The AI service is busy or at its limit. Your notes are saved; try again in a few minutes.",
  "analyse-key": "The AI key was rejected. Check it in frontend/.env.local.",
  "analyse-reply": "The AI reply was incomplete. Try again.",
};

// India's date, for both a plain day and a full timestamp.
const day = (value: string) =>
  new Date(value).toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short", timeZone: "Asia/Kolkata" });
const instagram = (url: string) => (url.startsWith("https://www.instagram.com/") ? url : undefined);
const field = "mt-1 rounded-md border bg-transparent px-3 py-2 text-sm";

export function PlanScreen({ businessId, guessed, input, saved, tomorrow, aiProblem, result }: {
  businessId: string;
  guessed: boolean;
  input: PlanInput | null;
  saved: SavedPlan | null;
  tomorrow: string;
  aiProblem: string | null;
  result?: string;
}) {
  // Over once its last post is before tomorrow.
  const over = saved?.posts.length ? saved.posts[saved.posts.length - 1].date < tomorrow : false;
  return (
    <>
      <PageHeader title="Calendar" description="A draft of next week's posts and ad ideas" />
      <div className="space-y-10">
        <form action={planWeek} className="max-w-xl space-y-3 border-t pt-6">
          {result && messages[result] && <p role="status" className="text-sm">{messages[result]}</p>}
          {guessed && (
            <p className="text-sm">
              Your business details are still unconfirmed guesses. <Link href={`/b/${businessId}/research`} className="underline">Check them</Link>.
            </p>
          )}
          <input type="hidden" name="businessId" value={businessId} />
          <label className="block text-sm">
            What is happening this week? Open jobs, offers, stories, with the facts
            <textarea name="notes" rows={5} maxLength={2000} defaultValue={input?.notes} className={`${field} block w-full`} />
          </label>
          <label className="block text-sm">
            Posts this week
            <select name="postCount" defaultValue={input?.postCount ?? 3} className={`${field} ml-3`}>
              {[1, 2, 3, 4, 5, 6, 7].map((n) => <option key={n} value={n}>{n}</option>)}
            </select>
          </label>
          <SubmitButton working="Planning… this can take a few minutes" disabled={!!aiProblem}>Plan the week</SubmitButton>
          {aiProblem && <p className="text-sm text-muted-foreground">Planning is off. {aiProblem}</p>}
        </form>

        {saved && (
          <section aria-label="Plan" className="space-y-6 border-t pt-6">
            <div>
              <h2 className="text-lg font-medium">Draft plan</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Written by AI on {day(saved.createdAt)} from data of {day(saved.dataFrom)}. Nothing is scheduled or posted.
              </p>
              {over && <p className="mt-1 text-sm text-bad">This week has passed. Plan a new one.</p>}
              <p className="mt-3">{saved.summary}</p>
            </div>
            <ul className="divide-y text-sm">
              {saved.posts.map((post) => (
                <li key={post.date} className="space-y-1 py-4 first:pt-0">
                  <h3 className="font-medium">{day(post.date)} · {post.format}</h3>
                  <p>{post.idea}</p>
                  <p className="max-w-prose border-l pl-3 whitespace-pre-line">{post.caption}</p>
                  <p>Make: {post.make}</p>
                  <p className="text-muted-foreground">
                    {post.why}{" "}
                    {post.sources.map((source, i) => (
                      <a key={source} href={instagram(source)} target="_blank" rel="noreferrer" className="mr-2 underline underline-offset-4">post {i + 1}</a>
                    ))}
                  </p>
                </li>
              ))}
            </ul>
            <p className="text-sm">
              <Link href={`/b/${businessId}/content`} className="underline">Check each poster or video</Link> before you post it.
            </p>
            {saved.ads.length > 0 && (
              <div className="text-sm">
                <h3 className="font-medium">Ad ideas to test</h3>
                <p className="text-muted-foreground">
                  Untested. You choose the budget. Check in Ads Manager whether Meta asks for a special ad category; job ads can need one.
                </p>
                <ul className="mt-3 space-y-4">
                  {saved.ads.map((ad) => (
                    <li key={ad.message}>
                      <p>{ad.goal}</p>
                      <p>Area: {ad.area}</p>
                      <p>Audience: {ad.audience}</p>
                      <p>Message: {ad.message}</p>
                      <p>Use: {ad.creative}</p>
                      <p>Count: {ad.measure}</p>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {saved.missing.length > 0 && <p className="text-sm text-muted-foreground">Still missing: {saved.missing.join("; ")}</p>}
          </section>
        )}
      </div>
    </>
  );
}
