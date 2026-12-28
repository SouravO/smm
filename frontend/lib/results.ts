// One business's pulled results and analysis, kept in data/<business id>/. Server code only.
// Callers pass an id taken from the saved businesses, never straight from a request.
import { readFileSync } from "node:fs";
import path from "node:path";
import { parseEnv } from "node:util";
import { analyse, type Analysis } from "../../agents/analyst/run.ts";
import { createMeta } from "../../agents/shared/meta.ts";
import { createProvider } from "../../agents/shared/providers/index.ts";
import type { Business } from "./businesses.ts";
import type { Connection } from "./meta.ts";
import { dataFile, readJson, writeJson } from "./store.ts";

export type Snapshot = Record<string, any>;
export type Report = Analysis & { createdAt: string; dataFrom: string; pageId?: string; adAccountId?: string };

const snapshotFile = (id: string) => dataFile(`${id}/snapshot.json`);
const reportFile = (id: string) => dataFile(`${id}/analysis.json`);
// Saved data is ignored once the business points at a different Page or ad account.
const sameAccounts = (saved: Snapshot, business: Business) =>
  saved.pageId === business.pageId && saved.adAccountId === business.adAccountId;

export async function readSnapshot(business: Business, file = snapshotFile(business.id)) {
  const saved = await readJson<Snapshot>(file);
  return saved && sameAccounts(saved, business) ? saved : null;
}

export async function readReport(business: Business) {
  const saved = await readJson<Report>(reportFile(business.id));
  return saved && sameAccounts(saved, business) ? saved : null;
}

// Each account is read with a login that shared it and has not expired.
export async function pullResults(business: Business, connections: Connection[], fetchFn = fetch): Promise<Snapshot> {
  const live = connections.filter((c) => !c.expiresAt || Date.parse(c.expiresAt) > Date.now());
  const page = live.find((c) => c.pages.some((p) => p.id === business.pageId));
  const ads = live.find((c) => c.adAccounts.some((a) => a.id === business.adAccountId));
  if (!page && !ads) throw new Error("No connected login can read this business");
  const snapshot: Snapshot = {
    pulledAt: new Date().toISOString(),
    pageId: business.pageId,
    adAccountId: business.adAccountId,
    page: page && (await createMeta(page.token, fetchFn).pull({ pageId: business.pageId })).page,
    ads: ads && (await createMeta(ads.token, fetchFn).pull({ adAccountId: business.adAccountId })).ads,
  };
  // A failed account must not replace the last good data.
  const failed = snapshot.page?.error ?? snapshot.page?.instagram?.error ?? snapshot.ads?.error;
  if (failed) throw new Error(failed);
  return snapshot;
}

export const saveSnapshot = (id: string, snapshot: Snapshot) => writeJson(snapshotFile(id), snapshot);

// The Gemini key and model are kept once, in the repo root .env. The app's own settings win.
export function aiEnv(env: NodeJS.ProcessEnv = process.env, file = path.join(process.cwd(), "..", ".env")) {
  let root: Record<string, string | undefined> = {};
  try {
    root = parseEnv(readFileSync(/*turbopackIgnore: true*/ file, "utf8"));
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error;
  }
  return {
    ...env,
    GEMINI_API_KEY: env.GEMINI_API_KEY || root.GEMINI_API_KEY,
    GEMINI_MODEL: env.GEMINI_MODEL || root.GEMINI_MODEL,
  };
}

// What still has to be set up before account data may be sent to an AI, or null when ready.
export function aiProblem(env: Record<string, string | undefined> = aiEnv()) {
  if (env.AI_PROVIDER === "anthropic") {
    return env.ANTHROPIC_API_KEY && env.ANTHROPIC_MODEL ? null : "Add ANTHROPIC_API_KEY to frontend/.env.local and restart the app.";
  }
  // Free-tier Gemini may keep and review prompts, so it needs the owner's explicit yes.
  const allowed = env.GEMINI_PAID_TIER === "true" || env.GEMINI_ALLOW_FREE_TIER === "true";
  if (env.AI_PROVIDER === "gemini" && allowed && env.GEMINI_API_KEY && env.GEMINI_MODEL) return null;
  return "Set up an AI provider in frontend/.env.local (see .env.example).";
}

export async function analyseBusiness(business: Business, snapshot: Snapshot) {
  const analysis = await analyse(business.name, snapshot, createProvider(aiEnv()));
  const { pageId, adAccountId } = business;
  const report: Report = { ...analysis, createdAt: new Date().toISOString(), dataFrom: snapshot.pulledAt, pageId, adAccountId };
  await writeJson(reportFile(business.id), report);
}
