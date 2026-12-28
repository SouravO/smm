import { connection } from "next/server";
import { Suspense } from "react";
import { OverviewScreen, OverviewSkeleton } from "@/components/screens/overview";
import { Results } from "@/components/screens/results";
import { readBusinesses } from "@/lib/businesses";
import { aiProblem, readReport, readSnapshot } from "@/lib/results";

export default function Page(props: PageProps<"/b/[businessId]">) {
  return (
    <Suspense fallback={<OverviewSkeleton />}>
      <Overview {...props} />
    </Suspense>
  );
}

async function Overview({ params, searchParams }: PageProps<"/b/[businessId]">) {
  await connection();
  const { businessId } = await params;
  const { result } = await searchParams;
  // The layout shows the not-found page; this stops an unknown id from being used as a folder name.
  const business = (await readBusinesses()).find((b) => b.id === businessId);
  if (!business) return null;
  return (
    <OverviewScreen businessId={businessId}>
      <Results
        businessId={businessId}
        snapshot={await readSnapshot(business)}
        report={await readReport(business)}
        aiProblem={aiProblem()}
        result={typeof result === "string" ? result : undefined}
      />
    </OverviewScreen>
  );
}
