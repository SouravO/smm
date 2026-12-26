import { notFound } from "next/navigation";
import { Suspense } from "react";
import { AppShell } from "@/components/app-shell";
import { businesses } from "@/lib/sample-data";

export function generateStaticParams() {
  return businesses.map(({ id }) => ({ businessId: id }));
}

export default function BusinessLayout({ children, params }: LayoutProps<"/b/[businessId]">) {
  return (
    <Suspense fallback={<p className="p-6">Loading…</p>}>
      {params.then(({ businessId }) => {
        // Once data is real, this is where business membership must be checked (M4).
        if (!businesses.some((business) => business.id === businessId)) notFound();
        return <AppShell businessId={businessId}>{children}</AppShell>;
      })}
    </Suspense>
  );
}
