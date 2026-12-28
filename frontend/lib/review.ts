// The last creative review, kept in data/<business id>/. Server code only. Uploaded files are not stored.
import { review, type Review } from "../../agents/reviewer/run.ts";
import { createProvider } from "../../agents/shared/providers/index.ts";
import type { Business } from "./businesses.ts";
import { aiEnv } from "./results.ts";
import { dataFile, readJson, writeJson } from "./store.ts";

export type Draft = { kind: "post" | "ad"; caption: string };
export type SavedReview = Draft & { createdAt: string; fileNames: string[]; report: Review };

const file = (id: string, name: string) => dataFile(`${id}/${name}.json`);

// The caption is kept apart, so a failed run does not lose what was typed.
export const readDraft = (id: string) => readJson<Draft>(file(id, "draft"));
export const saveDraft = (id: string, draft: Draft) => writeJson(file(id, "draft"), draft);
export const readReview = (id: string) => readJson<SavedReview>(file(id, "review"));

export async function reviewCreative(business: Business, draft: Draft, files: File[]) {
  // Name order, so slide 1, 2, 3 stay in order however they were picked.
  const sorted = [...files].sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true }));
  const fileNames = sorted.map((f) => f.name.slice(0, 100));
  const media = await Promise.all(
    sorted.map(async (f) => ({ mimeType: f.type, data: Buffer.from(await f.arrayBuffer()).toString("base64") })),
  );
  const report = await review({ business: business.name, brief: business.brief, ...draft, fileNames, media }, createProvider(aiEnv()));
  const saved: SavedReview = { ...draft, createdAt: new Date().toISOString(), fileNames, report };
  await writeJson(file(business.id, "review"), saved);
}
