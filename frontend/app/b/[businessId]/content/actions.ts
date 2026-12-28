"use server";

import { redirect } from "next/navigation";
import { aiFailure, savedBusiness } from "@/lib/action";
import { mediaProblem } from "@/lib/media";
import { aiProblem } from "@/lib/results";
import { reviewCreative, saveDraft, type Draft } from "@/lib/review";

export async function checkCreative(formData: FormData) {
  const business = await savedBusiness(formData);
  const draft: Draft = {
    kind: formData.get("kind") === "ad" ? "ad" : "post",
    caption: String(formData.get("caption") ?? "").slice(0, 2200), // Instagram's limit
  };
  await saveDraft(business.id, draft);
  // An empty file input still sends one nameless, empty file.
  const files = formData.getAll("files").filter((f): f is File => f instanceof File && f.size > 0);

  let result = "reviewed";
  if (mediaProblem(files)) result = "bad-upload";
  else if (aiProblem()) result = "analyse-failed";
  else {
    try {
      await reviewCreative(business, draft, files);
    } catch (error) {
      result = aiFailure(error);
    }
  }
  redirect(`/b/${business.id}/content?result=${result}`);
}
