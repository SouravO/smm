import { connection } from "next/server";
import { Suspense } from "react";
import { CampaignsScreen } from "@/components/screens/campaigns";
import { OverviewSkeleton } from "@/components/screens/overview";
import { readDraftAd, readLaunched, readProposal } from "@/lib/ad-store";
import { adToken } from "@/lib/ad-token";
import { adResults } from "@/lib/ads";
import { readBusinesses } from "@/lib/businesses";
import { readConnections } from "@/lib/meta";

export default function Page(props: PageProps<"/b/[businessId]/campaigns">) {
  return (
    <Suspense fallback={<OverviewSkeleton />}>
      <Campaigns {...props} />
    </Suspense>
  );
}

async function Campaigns({ params, searchParams }: PageProps<"/b/[businessId]/campaigns">) {
  await connection();
  const { businessId } = await params;
  const { note } = await searchParams;
  const business = (await readBusinesses()).find((b) => b.id === businessId);
  if (!business) return null;
  const token = adToken(business, await readConnections());
  const launched = await Promise.all(
    (await readLaunched(businessId)).map(async (ad) => ({
      ...ad,
      // shortcut: read live for each ad on every visit; cache when there are many.
      live: token ? await adResults(token, ad.adId).catch(() => null) : null,
    })),
  );
  return (
    <CampaignsScreen
      businessId={businessId}
      ready={!!token}
      draft={await readDraftAd(businessId)}
      proposal={await readProposal(businessId)}
      launched={launched}
      note={typeof note === "string" ? note : undefined}
    />
  );
}
