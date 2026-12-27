import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { AppShell } from "@/components/app-shell";
import { readBusinesses } from "@/lib/businesses";

export default function BusinessLayout({ children, params }: LayoutProps<"/b/[businessId]">) {
  return (
    <Suspense fallback={<p className="p-6">Loading…</p>}>
      <Shell params={params}>{children}</Shell>
    </Suspense>
  );
}

async function Shell({ children, params }: LayoutProps<"/b/[businessId]">) {
  await connection(); // businesses are added while the app runs
  const { businessId } = await params;
  const businesses = await readBusinesses();
  // Once there are real users, this is where business membership must be checked (M4).
  if (!businesses.some((business) => business.id === businessId)) notFound();
  return <AppShell businessId={businessId} businesses={businesses}>{children}</AppShell>;
}
