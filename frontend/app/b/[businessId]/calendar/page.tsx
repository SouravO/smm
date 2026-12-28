import { connection } from "next/server";
import { Suspense } from "react";
import { OverviewSkeleton } from "@/components/screens/overview";
import { PlanScreen } from "@/components/screens/plan";
import { readBusinesses } from "@/lib/businesses";
import { readPlan, readPlanInput } from "@/lib/plan";
import { aiProblem } from "@/lib/results";
import { nextDays } from "../../../../../agents/planner/run.ts";

export default function Page(props: PageProps<"/b/[businessId]/calendar">) {
  return (
    <Suspense fallback={<OverviewSkeleton />}>
      <Calendar {...props} />
    </Suspense>
  );
}

async function Calendar({ params, searchParams }: PageProps<"/b/[businessId]/calendar">) {
  await connection();
  const { businessId } = await params;
  const { result } = await searchParams;
  // The layout shows the not-found page; this stops an unknown id from being used as a folder name.
  const business = (await readBusinesses()).find((b) => b.id === businessId);
  if (!business) return null;
  return (
    <PlanScreen
      businessId={businessId}
      guessed={!!business.brief?.guessed}
      input={await readPlanInput(businessId)}
      saved={await readPlan(business)}
      tomorrow={nextDays()[0]}
      aiProblem={aiProblem()}
      result={typeof result === "string" ? result : undefined}
    />
  );
}
