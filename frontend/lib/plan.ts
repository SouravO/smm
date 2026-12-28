// The weekly draft plan and what the owner typed for it, kept in data/<business id>/. Server code only.
import { nextDays, plan, type Plan } from "../../agents/planner/run.ts";
import { createProvider } from "../../agents/shared/providers/index.ts";
import type { Business } from "./businesses.ts";
import { readComparison, readResearch } from "./research.ts";
import { aiEnv, type Snapshot } from "./results.ts";
import { dataFile, readJson, writeJson } from "./store.ts";

export type PlanInput = { notes: string; postCount: number };
export type SavedPlan = Plan & { createdAt: string; dataFrom: string; pageId?: string };

const file = (id: string, name: string) => dataFile(`${id}/${name}.json`);

// Kept apart from the plan, so a failed run does not lose the notes.
export const readPlanInput = (id: string) => readJson<PlanInput>(file(id, "plan-input"));
export const savePlanInput = (id: string, input: PlanInput) => writeJson(file(id, "plan-input"), input);

export async function readPlan(business: Business) {
  const saved = await readJson<SavedPlan>(file(business.id, "plan"));
  return saved && saved.pageId === business.pageId ? saved : null;
}

export async function makePlan(business: Business, input: PlanInput, snapshot: Snapshot) {
  const [report, comparison] = await Promise.all([readResearch(business), readComparison(business)]);
  // Findings from an earlier competitor read may be about other accounts.
  const research = report && report.dataFrom === comparison?.pulledAt ? { summary: report.summary, seen: report.seen, tryNext: report.tryNext } : undefined;
  const result = await plan(
    { business: business.name, brief: business.brief, ...input, dates: nextDays(), snapshot, research },
    createProvider(aiEnv()),
  );
  const saved: SavedPlan = { ...result, createdAt: new Date().toISOString(), dataFrom: snapshot.pulledAt, pageId: business.pageId };
  await writeJson(file(business.id, "plan"), saved);
}
