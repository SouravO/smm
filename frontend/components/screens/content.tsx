import { checkCreative } from "@/app/b/[businessId]/content/actions";
import { MediaInput } from "@/components/media-input";
import { PageHeader } from "@/components/page-header";
import { SubmitButton } from "@/components/submit-button";
import { CHECKS, passed } from "../../../agents/reviewer/run.ts";
import type { Draft, SavedReview } from "@/lib/review";

const messages: Record<string, string> = {
  reviewed: "Review ready.",
  "bad-upload": "Those files cannot be checked. Use one video or up to 10 images, 14 MB in total.",
  "analyse-failed": "The review did not finish. The AI service could not be reached or refused the files.",
  "analyse-billing": "The AI project has billing on but no credit. Add credit or turn billing off.",
  "analyse-quota": "Today's free AI limit is used up. It resets within a day; billing removes the limit.",
  "analyse-busy": "The AI service is busy or at its limit. Choose the files again in a few minutes.",
  "analyse-key": "The AI key was rejected. Check it in frontend/.env.local.",
  "analyse-reply": "The AI reply was cut off or unreadable. Choose the files and try again.",
};

const marks = { pass: ["Pass", "text-muted-foreground"], fix: ["Fix", "text-bad"], unclear: ["Can't tell", ""] } as const;
const order = { fix: 0, unclear: 1, pass: 2 };
const day = (value: string) => new Date(value).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });

export function ContentScreen({ businessId, draft, saved, aiProblem, result }: {
  businessId: string;
  draft: Draft | null;
  saved: SavedReview | null;
  aiProblem: string | null;
  result?: string;
}) {
  const report = saved?.report;
  return (
    <>
      <PageHeader title="Content" description="Check a poster or video before you post it" />
      <div className="space-y-10">
        <form action={checkCreative} className="max-w-xl space-y-3 border-t pt-6">
          {result && messages[result] && <p role="status" className="text-sm">{messages[result]}</p>}
          <input type="hidden" name="businessId" value={businessId} />
          <MediaInput />
          <label className="block text-sm">
            Caption
            <textarea name="caption" rows={5} maxLength={2200} defaultValue={draft?.caption} className="mt-1 w-full rounded-md border bg-transparent px-3 py-2 text-sm" />
          </label>
          <fieldset className="flex gap-4 text-sm">
            <legend className="sr-only">What it is for</legend>
            {(["post", "ad"] as const).map((kind) => (
              <label key={kind} className="flex items-center gap-2">
                <input type="radio" name="kind" value={kind} defaultChecked={(draft?.kind ?? "post") === kind} />
                {kind === "post" ? "A post" : "A paid ad"}
              </label>
            ))}
          </fieldset>
          <p className="text-sm text-muted-foreground">
            The files are sent to the AI and not stored here. On the free tier Google may keep and review them, including faces.
          </p>
          <SubmitButton working="Checking… this can take a few minutes" disabled={!!aiProblem}>Check it</SubmitButton>
          {aiProblem && <p className="text-sm text-muted-foreground">Checking is off. {aiProblem}</p>}
        </form>

        {saved && report && (
          <section aria-label="Review" className="space-y-5 border-t pt-6">
            <h2 className="text-lg font-medium">{passed(report)} of {report.checks.length} checks passed</h2>
            <p className="text-sm text-muted-foreground">
              Written by AI on {day(saved.createdAt)} for a {saved.kind}: {saved.fileNames.map((name, i) => `${i + 1}. ${name}`).join(", ")}. A checklist, not a prediction of results and not Meta approval.
            </p>
            <p>{report.summary}</p>
            <ul className="space-y-3 text-sm">
              {[...report.checks].sort((a, b) => order[a.result] - order[b.result]).map((check) => (
                <li key={check.id}>
                  <p>
                    <span className={marks[check.result][1]}>{marks[check.result][0]}</span> · {CHECKS[check.id]}
                  </p>
                  <p className="text-muted-foreground">{check.seen}</p>
                  {check.fix && <p>{check.fix}</p>}
                </li>
              ))}
            </ul>
            <div className="text-sm">
              <h3 className="font-medium">Suggested caption</h3>
              <p className="mt-1 max-w-prose border-l pl-3 whitespace-pre-line">{report.caption}</p>
            </div>
            <div className="text-sm">
              <h3 className="font-medium">What it read</h3>
              <p className="mt-1 max-w-prose whitespace-pre-line text-muted-foreground">{report.read}</p>
            </div>
          </section>
        )}
      </div>
    </>
  );
}
