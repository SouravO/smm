"use client";

import { Button } from "@/components/ui/button";

export default function ScreenError({ retry }: { error: unknown; retry: () => void }) {
  return (
    <div role="alert" className="border-t pt-6">
      <p className="text-sm">This screen could not be loaded.</p>
      <Button className="mt-3" size="sm" variant="outline" onClick={() => retry()}>Try again</Button>
    </div>
  );
}
