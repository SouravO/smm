// The login that can both post as the business's Page and spend from its ad account.
import type { Business } from "./businesses.ts";
import type { Connection } from "./meta.ts";

export function adToken(business: Business, connections: Connection[]) {
  return connections.find(
    (c) =>
      (!c.expiresAt || Date.parse(c.expiresAt) > Date.now()) &&
      c.pages.some((p) => p.id === business.pageId) &&
      c.adAccounts.some((a) => a.id === business.adAccountId),
  )?.token;
}
