// The user's businesses and which Page and ad account belongs to each. Server code only.
import { dataFile, readList, writeList } from "./store.ts";

// `guessed` marks a brief the owner has not checked yet.
export type Brief = { sells: string; area: string; customer: string; goal: string; competitors: string[]; guessed?: boolean };
export type Business = { id: string; name: string; pageId?: string; adAccountId?: string; brief?: Brief };

const FILE = dataFile("businesses.json");

export const readBusinesses = (file = FILE) => readList<Business>(file);

// Returns false for an empty or already used name.
export async function addBusiness(name: string, file = FILE) {
  const clean = name.trim().slice(0, 60);
  const list = await readBusinesses(file);
  if (!clean || list.some((b) => b.name.toLowerCase() === clean.toLowerCase())) return false;
  const slug = clean.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "business";
  let id = slug;
  for (let n = 2; list.some((b) => b.id === id); n++) id = `${slug}-${n}`;
  await writeList(file, [...list, { id, name: clean }]);
  return true;
}

export async function saveBrief(id: string, brief: Brief, file = FILE) {
  const list = await readBusinesses(file);
  const business = list.find((b) => b.id === id);
  if (!business) return false;
  business.brief = brief;
  await writeList(file, list);
  return true;
}

// A Page or ad account belongs to one business only, so their data never mixes.
export async function assignAccounts(id: string, pageId?: string, adAccountId?: string, file = FILE) {
  const list = await readBusinesses(file);
  const business = list.find((b) => b.id === id);
  const taken = list.some((b) => b.id !== id && ((pageId && b.pageId === pageId) || (adAccountId && b.adAccountId === adAccountId)));
  if (!business || taken) return false;
  Object.assign(business, { pageId, adAccountId });
  await writeList(file, list);
  return true;
}
