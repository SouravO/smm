"use client";

import { useState } from "react";

// Weekly columns from zero: earlier weeks muted, the current period in the accent.
export function WeeklyChart({ values, current, unit }: { values: number[]; current: number; unit: string }) {
  const [active, setActive] = useState(values.length - 1);
  const max = Math.max(...values, 1);
  const weekName = (i: number) => (i === values.length - 1 ? "Latest week" : `${values.length - 1 - i} weeks earlier`);
  const firstCurrent = values.length - current;

  return (
    <figure>
      <figcaption className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
        <span aria-live="polite">
          {weekName(active)}: <span className="font-medium text-foreground">{values[active]} {unit}</span>
        </span>
        <span className="flex gap-4">
          <span className="flex items-center gap-1.5"><i className="size-2 bg-chart-previous" />Previous {current} weeks</span>
          <span className="flex items-center gap-1.5"><i className="size-2 bg-brand" />Last {current} weeks</span>
        </span>
      </figcaption>
      <div className="mt-4 flex h-44 items-stretch border-b">
        {values.map((value, i) => (
          <button
            key={i}
            type="button"
            aria-label={`${weekName(i)}: ${value} ${unit}`}
            onFocus={() => setActive(i)}
            onMouseEnter={() => setActive(i)}
            className="group flex flex-1 items-end justify-center outline-none focus-visible:bg-muted"
          >
            <span
              className={`w-full max-w-10 rounded-t-sm transition-opacity group-hover:opacity-80 ${i < firstCurrent ? "bg-chart-previous" : "bg-brand"} mx-1`}
              style={{ height: `${(value / max) * 100}%` }}
            />
          </button>
        ))}
      </div>
      <div aria-hidden className="mt-2 flex text-center text-xs text-muted-foreground">
        {values.map((_, i) => (
          <span key={i} className="flex-1">W{i + 1}</span>
        ))}
      </div>
    </figure>
  );
}
