"use server";

import { redirect } from "next/navigation";
import { aiFailure, savedBusiness } from "@/lib/action";
import { readConnections } from "@/lib/meta";
import { aiProblem, analyseBusiness, pullResults, readSnapshot, saveSnapshot } from "@/lib/results";

export async function refreshData(formData: FormData) {
  const business = await savedBusiness(formData);
  let result = "refreshed";
  try {
    await saveSnapshot(business.id, await pullResults(business, await readConnections()));
  } catch (error) {
    console.error("Refresh failed:", (error as Error).message);
    result = "refresh-failed";
  }
  redirect(`/b/${business.id}?result=${result}`);
}

export async function analyseData(formData: FormData) {
  const business = await savedBusiness(formData);
  const snapshot = await readSnapshot(business);
  let result = "analysed";
  if (!snapshot || aiProblem()) result = "analyse-failed";
  else {
    try {
      await analyseBusiness(business, snapshot);
    } catch (error) {
      result = aiFailure(error);
    }
  }
  redirect(`/b/${business.id}?result=${result}`);
}
