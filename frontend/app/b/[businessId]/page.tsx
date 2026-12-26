import { Suspense } from "react";
import { OverviewScreen, OverviewSkeleton } from "@/components/screens/overview";

export default function Page({ params }: PageProps<"/b/[businessId]">) {
  return (
    <Suspense fallback={<OverviewSkeleton />}>
      {params.then(({ businessId }) => (
        <OverviewScreen businessId={businessId} />
      ))}
    </Suspense>
  );
}
