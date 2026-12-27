import Link from "next/link";
import { PageHeader } from "@/components/page-header";

export default function Page() {
  return (
    <>
      <PageHeader title="Settings" description="Members and preferences." />
      <p className="border-t pt-6 text-sm text-muted-foreground">
        Not built yet. Facebook and Instagram are connected on the <Link href="/businesses" className="underline">Businesses page</Link>.
      </p>
    </>
  );
}
