import { isUsername } from "../../agents/shared/meta.ts";

// Accepts names, @names or profile links, separated by spaces, commas or lines.
export const parseCompetitors = (text: string) =>
  [...new Set(
    text
      .split(/[\s,]+/)
      .map((v) => v.replace(/^(https?:\/\/)?(www\.)?instagram\.com\//i, "").replace(/^@/, "").replace(/[/?].*$/, "").toLowerCase())
      .filter(isUsername),
  )].slice(0, 5);
