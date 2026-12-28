"use client";

import { useState } from "react";
import { IMAGE_TYPES, mediaProblem, VIDEO_TYPES } from "@/lib/media";

// Checked here too, because an oversized upload fails before the server can explain why.
export function MediaInput() {
  const [problem, setProblem] = useState<string | null>(null);
  return (
    <label className="block text-sm">
      Poster, carousel images (up to 10) or one video, 14 MB in total. Slides are read in file name order.
      <input
        type="file"
        name="files"
        multiple
        required
        accept={[...IMAGE_TYPES, ...VIDEO_TYPES].join(",")}
        className="mt-1 block w-full text-sm file:mr-3 file:rounded-md file:border file:bg-transparent file:px-3 file:py-1.5 file:text-sm file:text-foreground"
        onChange={(event) => {
          const files = Array.from(event.target.files ?? []);
          const next = files.length ? mediaProblem(files) : null;
          event.target.setCustomValidity(next ?? "");
          setProblem(next);
        }}
      />
      {problem && <span role="alert" className="mt-1 block text-bad">{problem}</span>}
    </label>
  );
}
