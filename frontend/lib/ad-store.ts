// The ad waiting for approval, and the ads launched from the app, per business. Server code only.
// shortcut: plain files because the app runs on the owner's laptop; move to the database before hosting.
import { mkdir, rename, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import type { AdDraft } from "./ads.ts";
import { dataFile, readLocal } from "./store.ts";

export type Launched = { campaignId: string; adId: string; name: string; place: string; budget: number; days: number; createdAt: string; endsAt: string };

// What the ad writer filled in, which the owner can still change.
export type AdProposal = {
  pageId: string;
  adAccountId: string;
  images: AdDraft["images"];
  caption: string;
  place: string;
  days: number;
  budget: number | null;
  jobAd: boolean | null;
  why?: string;
  fixes: string[];
  questions?: string[];
  // Redrawn slides waiting for the owner to use or drop them.
  redrawn?: { images: AdDraft["images"]; caption: string };
};

const proposalFile = (id: string) => dataFile(`${id}/proposed-ad.json`);
const draftFile = (id: string) => dataFile(`${id}/pending-ad.json`);
const listFile = (id: string) => dataFile(`${id}/launched-ads.json`);

async function save(file: string, value: unknown) {
  await mkdir(path.dirname(file), { recursive: true });
  await writeFile(file, JSON.stringify(value), { mode: 0o600 });
}

export const readProposal = (id: string) => readLocal<AdProposal>(proposalFile(id));
export const saveProposal = (id: string, proposal: AdProposal) => save(proposalFile(id), proposal);
export const dropProposal = (id: string) => rm(proposalFile(id), { force: true });

export const readDraftAd = (id: string, file = draftFile(id)) => readLocal<AdDraft>(file);
export const saveDraftAd = (id: string, draft: AdDraft, file = draftFile(id)) => save(file, draft);
export const dropDraftAd = (id: string, file = draftFile(id)) => rm(file, { force: true });

// Takes the draft for launching. Renaming succeeds for one caller only, so a double click makes one ad.
export async function claimDraftAd(id: string, draftId: string, file = draftFile(id)) {
  const claimed = `${file}.launching`;
  try {
    await rename(file, claimed);
  } catch {
    return null;
  }
  const draft = await readLocal<AdDraft>(claimed);
  const restore = () => rename(claimed, file);
  if (draft?.id !== draftId) {
    await restore();
    return null;
  }
  return { draft, restore, done: () => rm(claimed, { force: true }) };
}

export const readLaunched = async (id: string, file = listFile(id)) => (await readLocal<Launched[]>(file)) ?? [];
export async function addLaunched(id: string, ad: Launched, file = listFile(id)) {
  await save(file, [ad, ...(await readLaunched(id, file))]);
}
