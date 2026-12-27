// `npm run pull:meta` lists what the token can see.
// `npm run pull:meta -- <business>` saves that business's data to data/<business>/.
// Read-only, and nothing is sent to an AI provider.
import { mkdir, writeFile } from "node:fs/promises";
import { createMeta } from "./meta.ts";

const { META_ACCESS_TOKEN, META_PAGE_ID, META_AD_ACCOUNT_ID } = process.env;
if (!META_ACCESS_TOKEN) throw new Error("Set META_ACCESS_TOKEN in .env (see docs/meta-access.md)");
const meta = createMeta(META_ACCESS_TOKEN);
const business = process.argv[2];

if (!business) {
  console.log(JSON.stringify(await meta.list(), null, 2));
} else {
  if (!/^[a-z0-9-]+$/.test(business)) throw new Error("Business name: lowercase letters, digits and hyphens only");
  if (!META_PAGE_ID && !META_AD_ACCOUNT_ID) throw new Error("Set META_PAGE_ID and/or META_AD_ACCOUNT_ID in .env");
  const data = await meta.pull({ pageId: META_PAGE_ID, adAccountId: META_AD_ACCOUNT_ID });
  const folder = new URL(`../../data/${business}/`, import.meta.url);
  await mkdir(folder, { recursive: true });
  const file = new URL(`meta-${data.pulledAt.replaceAll(":", "-")}.json`, folder);
  await writeFile(file, JSON.stringify(data, null, 2));
  const errors = JSON.stringify(data).match(/"error":/g)?.length ?? 0;
  console.log(`Saved ${file.pathname} (${errors} part(s) failed; search the file for "error")`);
}
