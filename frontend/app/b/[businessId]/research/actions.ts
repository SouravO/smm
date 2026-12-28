"use server";

import { redirect } from "next/navigation";
import { aiFailure, savedBusiness } from "@/lib/action";
import { saveBrief } from "@/lib/businesses";
import { parseCompetitors } from "@/lib/competitors";
import { readConnections } from "@/lib/meta";
import { pullCompetitors, researchBusiness, type Comparison } from "@/lib/research";
import { aiProblem } from "@/lib/results";

export async function runResearch(formData: FormData) {
  const business = await savedBusiness(formData);
  const text = (name: string) => String(formData.get(name) ?? "").trim().slice(0, 300);
  const competitors = parseCompetitors(String(formData.get("competitors") ?? ""));
  business.brief = { sells: text("sells"), area: text("area"), customer: text("customer"), goal: text("goal"), competitors, guessed: business.brief?.guessed && !formData.get("checked") };
  await saveBrief(business.id, business.brief);

  const back = (result: string) => redirect(`/b/${business.id}/research?result=${result}`);
  if (!competitors.length) back("saved");

  let comparison: Comparison | undefined;
  try {
    comparison = await pullCompetitors(business, await readConnections());
  } catch (error) {
    console.error("Competitor read failed:", (error as Error).message);
  }
  if (!comparison) back("read-failed");

  let result = "analysed";
  if (aiProblem()) result = "analyse-failed";
  else {
    try {
      await researchBusiness(business, comparison!);
    } catch (error) {
      result = aiFailure(error);
    }
  }
  back(result);
}
