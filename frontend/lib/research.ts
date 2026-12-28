// Competitor figures and the researcher's reply, kept in data/<business id>/. Server code only.
import { research, stats, type Research, type Stats } from "../../agents/researcher/run.ts";
import { createMeta } from "../../agents/shared/meta.ts";
import { createProvider } from "../../agents/shared/providers/index.ts";
import type { Business } from "./businesses.ts";
import type { Connection } from "./meta.ts";
import { aiEnv, readSnapshot } from "./results.ts";
import { dataFile, readJson, writeJson } from "./store.ts";

export type Comparison = { pulledAt: string; pageId?: string; own?: Stats; ownPulledAt?: string; accounts: Stats[]; raw: Record<string, any>[] };
export type ResearchReport = Research & { createdAt: string; dataFrom: string; pageId?: string };

const file = (id: string, name: string) => dataFile(`${id}/${name}.json`);

// Ignored once the business points at a different Page.
async function read<T extends { pageId?: string }>(business: Business, name: string) {
  const saved = await readJson<T>(file(business.id, name));
  return saved && saved.pageId === business.pageId ? saved : null;
}

export const readComparison = (business: Business) => read<Comparison>(business, "competitors");
export const readResearch = (business: Business) => read<ResearchReport>(business, "research");

// The business's own posts come from the last Refresh data, so they can be older than the competitors'.
const ownAccount = async (business: Business) => {
  const snapshot = await readSnapshot(business);
  const page = snapshot?.page;
  if (!Array.isArray(page?.instagram)) return undefined;
  return { pulledAt: String(snapshot!.pulledAt), account: { ...page.profile, media: { data: page.instagram } } };
};

// Throws when no competitor could be read, so the last good figures are kept.
export async function pullCompetitors(business: Business, connections: Connection[], fetchFn = fetch) {
  const login = connections.find(
    (c) => (!c.expiresAt || Date.parse(c.expiresAt) > Date.now()) && c.pages.some((p) => p.id === business.pageId),
  );
  if (!login) throw new Error("No connected login can read this business's Page");
  const raw = await createMeta(login.token, fetchFn).competitors(business.pageId!, business.brief?.competitors ?? []);
  if (!raw.some((account) => !account.error)) throw new Error(raw[0]?.error ?? "No competitors named");
  const own = await ownAccount(business);
  const comparison: Comparison = {
    pulledAt: new Date().toISOString(),
    pageId: business.pageId,
    own: own && stats(own.account, Date.parse(own.pulledAt)),
    ownPulledAt: own?.pulledAt,
    accounts: raw.map((account) => stats(account)),
    raw,
  };
  await writeJson(file(business.id, "competitors"), comparison);
  return comparison;
}

export async function researchBusiness(business: Business, comparison: Comparison) {
  const reply = await research(business, (await ownAccount(business))?.account, comparison.raw, createProvider(aiEnv()));
  const report: ResearchReport = { ...reply, createdAt: new Date().toISOString(), dataFrom: comparison.pulledAt, pageId: business.pageId };
  await writeJson(file(business.id, "research"), report);
}
