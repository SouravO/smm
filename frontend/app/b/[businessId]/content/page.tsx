import { connection } from "next/server";
import { Suspense } from "react";
import { OverviewSkeleton } from "@/components/screens/overview";
import { ContentScreen } from "@/components/screens/content";
import { readBusinesses } from "@/lib/businesses";
import { aiProblem } from "@/lib/results";
import { readDraft, readReview } from "@/lib/review";

export default function Page(props: PageProps<"/b/[businessId]/content">) {
  return (
    <Suspense fallback={<OverviewSkeleton />}>
      <Content {...props} />
    </Suspense>
  );
}

async function Content({ params, searchParams }: PageProps<"/b/[businessId]/content">) {
  await connection();
  const { businessId } = await params;
  const { result } = await searchParams;
  // The layout shows the not-found page; this stops an unknown id from being used as a folder name.
  const business = (await readBusinesses()).find((b) => b.id === businessId);
  if (!business) return null;
  return (
    <ContentScreen
      businessId={businessId}
      draft={await readDraft(businessId)}
      saved={await readReview(businessId)}
      aiProblem={aiProblem()}
      result={typeof result === "string" ? result : undefined}
    />
  );
}
