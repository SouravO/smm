"use server";

import { redirect } from "next/navigation";
import { aiFailure, savedBusiness } from "@/lib/action";
import { makePlan, savePlanInput } from "@/lib/plan";
import { aiProblem, readSnapshot } from "@/lib/results";

export async function planWeek(formData: FormData) {
  const business = await savedBusiness(formData);
  const count = Math.trunc(Number(formData.get("postCount")));
  const input = {
    notes: String(formData.get("notes") ?? "").trim().slice(0, 2000),
    postCount: count >= 1 && count <= 7 ? count : 3,
  };
  await savePlanInput(business.id, input);

  const snapshot = await readSnapshot(business);
  let result = "planned";
  if (!snapshot) result = "no-data";
  else if (aiProblem()) result = "analyse-failed";
  else {
    try {
      await makePlan(business, input, snapshot);
    } catch (error) {
      result = aiFailure(error);
    }
  }
  redirect(`/b/${business.id}/calendar?result=${result}`);
}
