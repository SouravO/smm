import { PageHeader } from "@/components/page-header";
import { screens, type ScreenSlug } from "@/lib/screens";

export function Placeholder({ slug }: { slug: ScreenSlug }) {
  const screen = screens.find((item) => item.slug === slug)!;
  return (
    <>
      <PageHeader title={screen.label} description={screen.purpose} />
      <p className="border-t pt-6 text-sm text-muted-foreground">Not built yet. There is no data on this screen.</p>
    </>
  );
}
