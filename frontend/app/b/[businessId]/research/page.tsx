import { connection } from "next/server";
import { Suspense } from "react";
import { OverviewSkeleton } from "@/components/screens/overview";
import { ResearchScreen } from "@/components/screens/research";
import { readBusinesses } from "@/lib/businesses";
import { readComparison, readResearch } from "@/lib/research";
import { aiProblem } from "@/lib/results";

export default function Page(props: PageProps<"/b/[businessId]/research">) {
  return (
    <Suspense fallback={<OverviewSkeleton />}>
      <Research {...props} />
    </Suspense>
  );
}

async function Research({ params, searchParams }: PageProps<"/b/[businessId]/research">) {
  await connection();
  const { businessId } = await params;
  const { result } = await searchParams;
  // The layout shows the not-found page; this stops an unknown id from being used as a folder name.
  const business = (await readBusinesses()).find((b) => b.id === businessId);
  if (!business) return null;
  return (
    <ResearchScreen
      business={business}
      comparison={await readComparison(business)}
      report={await readResearch(business)}
      aiProblem={aiProblem()}
      result={typeof result === "string" ? result : undefined}
    />
  );
}
