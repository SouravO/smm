import Link from "next/link";
import { approveAd, askAgain, cancelAd, chooseSlides, makeSlides, pauseAd, prepareAd, reviewAd, startOver } from "@/app/b/[businessId]/campaigns/actions";
import { PageHeader } from "@/components/page-header";
import { SubmitButton } from "@/components/submit-button";
import { Button } from "@/components/ui/button";
import { adStatus } from "@/lib/ad-status";
import { type AdDraft, withTax } from "@/lib/ads";
import { hasTemplate } from "@/lib/slides";
import type { AdProposal, Launched } from "@/lib/ad-store";

const input = "mt-1 w-full rounded-md border bg-transparent px-3 py-2 text-sm";
const rupees = (value: number) => `₹${value.toLocaleString("en-IN")}`;
const when = (value: string) => new Date(value).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit", timeZone: "Asia/Kolkata" });

function Slides({ images }: { images: AdDraft["images"] }) {
  return (
    <div className="flex gap-2 overflow-x-auto">
      {images.map((image, i) => (
        // eslint-disable-next-line @next/next/no-img-element
        <img key={i} src={`data:${image.type};base64,${image.data}`} alt={`Slide ${i + 1}`} className="h-64 rounded-md border" />
      ))}
    </div>
  );
}

export function CampaignsScreen({ businessId, ready, draft, proposal, launched, note }: {
  businessId: string;
  ready: boolean;
  draft: AdDraft | null;
  proposal: AdProposal | null;
  launched: (Launched & { live: Record<string, any> | null })[];
  note?: string;
}) {
  const hidden = <input type="hidden" name="businessId" value={businessId} />;
  return (
    <>
      <PageHeader title="Campaigns" description="Run an Instagram message ad. Nothing is spent until you approve it." />
      <div className="space-y-10">
        {note && <p role="status" className="border-t pt-4 text-sm">{note}</p>}
        {!ready ? (
          <p className="border-t pt-6 text-sm">
            Connect Facebook and choose this business’s Page and ad account on the <Link href="/businesses" className="underline">Businesses page</Link>.
          </p>
        ) : draft ? (
          <section aria-label="Check the ad" className="max-w-xl space-y-4 border-t pt-6">
            <h2 className="text-lg font-medium">Check your ad</h2>
            <Slides images={draft.images} />
            <p className="text-sm whitespace-pre-line">{draft.caption}</p>
            <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-sm">
              <dt className="text-muted-foreground">Shown in</dt>
              <dd>{draft.place.name}{draft.place.type === "city" ? `, ${draft.place.region} (within 40 km)` : " (whole state)"}, ages 18–65</dd>
              <dt className="text-muted-foreground">Button</dt>
              <dd>Send an Instagram message</dd>
              <dt className="text-muted-foreground">Job ad</dt>
              <dd>{draft.jobAd ? "Yes" : "No"}</dd>
              <dt className="text-muted-foreground">Runs for</dt>
              <dd>{draft.days} days from approval</dd>
              <dt className="text-muted-foreground">Budget</dt>
              <dd>{rupees(draft.budget)}, about {rupees(withTax(draft.budget))} with tax</dd>
            </dl>
            <div className="flex gap-3">
              <form action={approveAd}>
                {hidden}
                <input type="hidden" name="draftId" value={draft.id} />
                <SubmitButton working="Sending to Meta…">Approve and run ({rupees(draft.budget)})</SubmitButton>
              </form>
              <form action={cancelAd}>
                {hidden}
                <SubmitButton variant="outline" working="Removing…">Change it</SubmitButton>
              </form>
            </div>
          </section>
        ) : proposal ? (
          <div className="max-w-xl space-y-4 border-t pt-6">
            <h2 className="text-lg font-medium">{proposal.caption ? "Filled in for you. Change anything you like." : "Your ad details"}</h2>
            <Slides images={proposal.images} />
            {proposal.why && <p className="text-sm text-muted-foreground">{proposal.why}</p>}
            {proposal.redrawn && (
              <section aria-label="New slides" className="space-y-3 rounded-md border p-3">
                <h3 className="text-sm font-medium">New slides. Check every word before using them.</h3>
                <Slides images={proposal.redrawn.images} />
                <p className="text-sm whitespace-pre-line">{proposal.redrawn.caption}</p>
                <form action={chooseSlides} className="flex gap-3">
                  {hidden}
                  <Button type="submit" name="use" value="new">Use these</Button>
                  <Button type="submit" name="use" value="old" variant="outline">Keep mine</Button>
                </form>
              </section>
            )}
            {/* The key resets the fields when a new suggestion arrives. */}
            <form key={proposal.images[0].data.slice(-40) + proposal.caption} action={reviewAd} className="space-y-4">
              {hidden}
              {(proposal.fixes.length > 0 || (proposal.questions?.length ?? 0) > 0) && (
                <fieldset className="space-y-2 text-sm">
                  <legend className="font-medium">Improve the slides</legend>
                  {proposal.fixes.map((fix) => (
                    <label key={fix} className="flex items-start gap-2">
                      <input type="checkbox" name="fix" value={fix} className="mt-1" /> {fix}
                    </label>
                  ))}
                  {(proposal.questions?.length ?? 0) > 0 && (
                    <ul className="list-disc pl-5">
                      {proposal.questions!.map((q) => <li key={q}>{q}</li>)}
                    </ul>
                  )}
                </fieldset>
              )}
              {hasTemplate(businessId) ? (
                <div className="space-y-2">
                  <label className="block text-sm">
                    What to add or change on the slides (only true facts)
                    <textarea name="answers" rows={3} maxLength={1000} placeholder="Full-time, on-site in Kozhikode" className={input} />
                  </label>
                  <SubmitButton variant="outline" formAction={makeSlides} formNoValidate working="Making slides… about a minute">Make corrected slides</SubmitButton>
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">New slides can’t be drawn for this business yet: it has no design set up.</p>
              )}
              <label className="block text-sm">
                Caption
                <textarea name="caption" rows={10} maxLength={2200} required defaultValue={proposal.caption} className={input} />
              </label>
              <label className="block text-sm">
                City or state
                <input name="place" required defaultValue={proposal.place} placeholder="Kozhikode" className={input} />
              </label>
              <div className="flex gap-4">
                <label className="block flex-1 text-sm">
                  Total budget (₹, before tax)
                  <input name="budget" type="number" min={1} step={1} required defaultValue={proposal.budget ?? ""} className={input} />
                </label>
                <label className="block flex-1 text-sm">
                  Days
                  <input name="days" type="number" min={1} max={14} required defaultValue={proposal.days} className={input} />
                </label>
              </div>
              <p className="text-sm text-muted-foreground">The budget is a small starting test, not a forecast.</p>
              <fieldset className="flex gap-4 text-sm">
                <legend className="mb-1">Is this a job ad?</legend>
                {[true, false].map((value) => (
                  <label key={String(value)} className="flex items-center gap-2">
                    <input type="radio" name="jobAd" value={value ? "yes" : "no"} required defaultChecked={proposal.jobAd === value} /> {value ? "Yes" : "No"}
                  </label>
                ))}
              </fieldset>
              <SubmitButton working="Working…">Review ad</SubmitButton>
            </form>
            <form action={askAgain}>
              {hidden}
              <SubmitButton variant="outline" working="Reading your poster…">Ask the AI again</SubmitButton>
            </form>
            <form action={startOver}>
              {hidden}
              <SubmitButton variant="outline" working="Removing…">Use another poster</SubmitButton>
            </form>
          </div>
        ) : (
          <form action={prepareAd} className="max-w-xl space-y-4 border-t pt-6">
            {hidden}
            <label className="block text-sm">
              Poster or carousel slides (PNG or JPG, up to 10, in file name order)
              <input type="file" name="files" multiple required accept="image/png,image/jpeg" className="mt-1 block w-full text-sm" />
            </label>
            <p className="text-sm text-muted-foreground">
              The AI reads the poster and your past results, then fills in the caption, place and budget. On the free tier Google may keep and review them.
            </p>
            <SubmitButton working="Reading your poster… this can take a minute">Prepare my ad</SubmitButton>
          </form>
        )}

        {launched.length > 0 && (
          <section aria-label="Ads run from here" className="border-t pt-6">
            <h2 className="text-lg font-medium">Ads run from here</h2>
            <ul className="mt-3 divide-y text-sm">
              {launched.map((ad) => {
                const state = ad.live ? adStatus(ad.live, new Date().toISOString()) : null;
                const figures = ad.live?.figures;
                return (
                  <li key={ad.campaignId} className="flex flex-wrap items-center justify-between gap-3 py-3">
                    <div>
                      <p>{ad.name}</p>
                      <p className="text-muted-foreground">
                        {state?.status ?? "Status not read"} · {rupees(ad.budget)} until {when(ad.endsAt)}
                        {ad.live && ` · spent ₹${figures?.spend ?? 0}, ${figures?.impressions ?? 0} views, ${figures?.clicks ?? 0} clicks`}
                      </p>
                      {state?.reason && <p className="max-w-prose text-bad">{state.reason}</p>}
                    </div>
                    {state?.status !== "Ended" && state?.status !== "Campaign paused" && (
                      <form action={pauseAd}>
                        {hidden}
                        <input type="hidden" name="campaignId" value={ad.campaignId} />
                        <SubmitButton variant="outline" working="Pausing…">Pause</SubmitButton>
                      </form>
                    )}
                  </li>
                );
              })}
            </ul>
          </section>
        )}
      </div>
    </>
  );
}
