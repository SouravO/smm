"use server";

import { redirect } from "next/navigation";
import { aiFailure, savedBusiness } from "@/lib/action";
import { budgetProblem, findPlace, launchAd, limits, pauseCampaign, suggestBudget } from "@/lib/ads";
import { addLaunched, claimDraftAd, dropDraftAd, dropProposal, readLaunched, readProposal, saveDraftAd, saveProposal, type AdProposal } from "@/lib/ad-store";
import type { Business } from "@/lib/businesses";
import { mediaProblem } from "@/lib/media";
import { readConnections } from "@/lib/meta";
import { adToken } from "@/lib/ad-token";
import { aiEnv, aiProblem, readSnapshot } from "@/lib/results";
import { hasTemplate, renderSlides } from "@/lib/slides";
import { writeAd } from "../../../../../agents/adwriter/run.ts";
import { summarize } from "../../../../../agents/analyst/run.ts";
import { createProvider } from "../../../../../agents/shared/providers/index.ts";
import { writeSlides } from "../../../../../agents/slidewriter/run.ts";

const back = (business: Business, note: string) =>
  redirect(`/b/${business.id}/campaigns?note=${encodeURIComponent(note.slice(0, 300))}`);

// Step 1: the ad writer reads the slides and fills in the details for the owner to change.
export async function prepareAd(formData: FormData) {
  const business = await savedBusiness(formData);
  const token = adToken(business, await readConnections());
  if (!token) back(business, "Connect a Facebook login that has this Page and ad account.");
  const files = formData
    .getAll("files")
    .filter((f): f is File => f instanceof File && f.size > 0)
    // Name order, so slide 1, 2, 3 stay in order however they were picked.
    .sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true }));
  if (mediaProblem(files) || files.some((f) => !["image/png", "image/jpeg"].includes(f.type))) {
    back(business, "Choose 1 to 10 PNG or JPG images, 14 MB in total.");
  }
  const images = await Promise.all(files.map(async (f) => ({ type: f.type, data: Buffer.from(await f.arrayBuffer()).toString("base64") })));

  let note = "";
  const proposal: AdProposal = { pageId: business.pageId!, adAccountId: business.adAccountId!, images, caption: "", place: "", days: 2, budget: null, jobAd: null, fixes: [], questions: [] };
  try {
    const money = suggestBudget(await limits(token!, business.adAccountId!));
    if (money) Object.assign(proposal, money);
    else note = "The ad account does not have enough money for one day. Add money before running. ";
  } catch (error) {
    note = `${(error as Error).message}. `;
  }
  note += await fillIn(business, proposal);
  await dropDraftAd(business.id);
  await saveProposal(business.id, proposal);
  if (note) back(business, note);
  redirect(`/b/${business.id}/campaigns`);
}

// Runs the ad writer on the proposal's slides. Returns what to tell the owner, or "".
async function fillIn(business: Business, proposal: AdProposal) {
  const off = aiProblem();
  if (off) return `Fill in the details yourself. ${off}`;
  try {
    const snapshot = await readSnapshot(business);
    const media = proposal.images.map((i) => ({ mimeType: i.type, data: i.data }));
    const results = snapshot ? summarize(snapshot) : undefined;
    Object.assign(proposal, await writeAd({ business: business.name, brief: business.brief, results, media }, createProvider(aiEnv())));
    return "";
  } catch (error) {
    const why = ({
      "analyse-busy": "The AI is busy right now. Wait a few minutes, then press Ask the AI again.",
      "analyse-quota": "Today's free AI limit is used up.",
    } as Record<string, string>)[aiFailure(error)];
    return `${why ?? "The AI could not read the poster."} You can also fill in the details yourself.`;
  }
}

// The same slides again, without uploading them again. Replaces what is in the form.
export async function askAgain(formData: FormData) {
  const business = await savedBusiness(formData);
  const proposal = await readProposal(business.id);
  if (!proposal) back(business, "Upload the poster again.");
  const note = await fillIn(business, proposal!);
  await saveProposal(business.id, proposal!);
  if (note) back(business, note);
  redirect(`/b/${business.id}/campaigns`);
}

// What the owner has in the form, so no edit is lost between steps.
const fromForm = (proposal: AdProposal, formData: FormData): AdProposal => ({
  ...proposal,
  caption: String(formData.get("caption") ?? "").trim().slice(0, 2200),
  place: String(formData.get("place") ?? "").trim(),
  days: Number(formData.get("days")),
  budget: Number(formData.get("budget")),
  jobAd: formData.has("jobAd") ? formData.get("jobAd") === "yes" : proposal.jobAd,
});

// Redraws the slides with the ticked fixes and the owner's answers. The old ones stay until chosen.
export async function makeSlides(formData: FormData) {
  const business = await savedBusiness(formData);
  const saved = await readProposal(business.id);
  if (!saved || !hasTemplate(business.id)) back(business, "Upload the poster again.");
  const proposal = fromForm(saved!, formData);
  await saveProposal(business.id, proposal);
  const fixes = formData.getAll("fix").map(String);
  const answers = String(formData.get("answers") ?? "").trim().slice(0, 1000);
  if (!fixes.length && !answers) back(business, "Tick a fix or write what to add.");
  const off = aiProblem();
  if (off) back(business, off);

  let problem = "";
  try {
    const media = proposal.images.map((i) => ({ mimeType: i.type, data: i.data }));
    const slides = await writeSlides({ business: business.name, caption: proposal.caption, fixes, answers, media }, createProvider(aiEnv()));
    await saveProposal(business.id, { ...proposal, redrawn: { images: await renderSlides(slides), caption: slides.caption } });
  } catch (error) {
    const busy = aiFailure(error) === "analyse-busy";
    problem = busy ? "The AI is busy right now. Your slides are unchanged; try again in a few minutes." : "New slides could not be made. Your slides are unchanged.";
  }
  if (problem) back(business, problem);
  redirect(`/b/${business.id}/campaigns`);
}

export async function chooseSlides(formData: FormData) {
  const business = await savedBusiness(formData);
  const proposal = await readProposal(business.id);
  if (proposal?.redrawn) {
    const { redrawn, ...kept } = proposal;
    const use = formData.get("use") === "new";
    await saveProposal(business.id, use ? { ...kept, ...redrawn, fixes: [], questions: [] } : kept);
    await dropDraftAd(business.id);
  }
  redirect(`/b/${business.id}/campaigns`);
}

// Step 2: check the edited details. Nothing is sent to Meta to be published.
export async function reviewAd(formData: FormData) {
  const business = await savedBusiness(formData);
  const token = adToken(business, await readConnections());
  const proposal = await readProposal(business.id);
  if (!token || !proposal || proposal.pageId !== business.pageId || proposal.adAccountId !== business.adAccountId) {
    back(business, "Upload the poster again.");
  }
  const edited = fromForm(proposal!, formData);
  await saveProposal(business.id, edited); // keeps the edits if something needs fixing
  if (!edited.caption) back(business, "Write a caption.");
  if (/\[[^\]]*\]/.test(edited.caption)) back(business, "Fill in the [blanks] in the caption.");

  let problem: string | null = null;
  try {
    const place = await findPlace(token!, edited.place);
    problem = place ? budgetProblem(edited.budget!, edited.days, await limits(token!, business.adAccountId!)) : "Meta does not know that place.";
    if (!problem) {
      await saveDraftAd(business.id, {
        id: crypto.randomUUID(),
        pageId: edited.pageId,
        adAccountId: edited.adAccountId,
        caption: edited.caption,
        images: edited.images,
        place: place!,
        days: edited.days,
        budget: edited.budget!,
        jobAd: edited.jobAd!,
        createdAt: new Date().toISOString(),
      });
    }
  } catch (error) {
    problem = (error as Error).message;
  }
  if (problem) back(business, problem);
  redirect(`/b/${business.id}/campaigns`);
}

export async function startOver(formData: FormData) {
  const business = await savedBusiness(formData);
  await dropDraftAd(business.id);
  await dropProposal(business.id);
  redirect(`/b/${business.id}/campaigns`);
}

// Step 2: the owner's approval. Only the saved ad is launched; no amounts are taken from the browser.
export async function approveAd(formData: FormData) {
  const business = await savedBusiness(formData);
  const token = adToken(business, await readConnections());
  const claimed = await claimDraftAd(business.id, String(formData.get("draftId")));
  if (!claimed) back(business, "That ad is no longer waiting. Check the list below before making it again.");
  const { draft, restore, done } = claimed!;

  let note = "Sent to Meta. It will run after Meta's review.";
  try {
    if (!token || draft.pageId !== business.pageId || draft.adAccountId !== business.adAccountId) throw new Error("The connected accounts have changed. Make the ad again.");
    const problem = budgetProblem(draft.budget, draft.days, await limits(token, draft.adAccountId));
    if (problem) throw new Error(problem);
    const name = `${business.name} | ${draft.place.name} | ${new Date().toISOString().slice(0, 16)}`;
    const made = await launchAd(token, draft, name);
    // The ad is live from here, so the draft goes first: nothing after this may offer it again.
    await done();
    await dropProposal(business.id);
    await addLaunched(business.id, { ...made, name, place: draft.place.name, budget: draft.budget, days: draft.days, createdAt: new Date().toISOString() })
      .catch(() => (note = `Sent to Meta, but it could not be added to the list here. Find "${name}" in Ads Manager.`));
  } catch (error) {
    console.error("Ad launch failed:", (error as Error).message);
    await restore().catch(() => {});
    note = `Not launched: ${(error as Error).message}`;
  }
  back(business, note);
}

export async function cancelAd(formData: FormData) {
  const business = await savedBusiness(formData);
  await dropDraftAd(business.id);
  redirect(`/b/${business.id}/campaigns`);
}

export async function pauseAd(formData: FormData) {
  const business = await savedBusiness(formData);
  const token = adToken(business, await readConnections());
  // Only a campaign this business launched here.
  const ad = (await readLaunched(business.id)).find((a) => a.campaignId === formData.get("campaignId"));
  let note = "Paused.";
  try {
    if (!ad || !token) throw new Error("That ad cannot be paused here. Use Ads Manager.");
    await pauseCampaign(token, ad.campaignId);
  } catch (error) {
    note = `Not paused: ${(error as Error).message}`;
  }
  back(business, note);
}
