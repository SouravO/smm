// People who contacted a business, added by the owner. Personal data: kept in the gitignored data/ folder,
// per business, and never sent to an AI. Server code only.
// shortcut: plain files because the app runs on the owner's laptop; move to the database before hosting.
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { dataFile, readLocal } from "./store.ts";

export const SOURCES = { ad: "Ad", instagram: "Instagram post or DM", whatsapp: "WhatsApp", other: "Other" } as const;
export const STATUSES = { new: "New", contacted: "Contacted", shortlisted: "Shortlisted", won: "Hired / bought", no: "Not a fit" } as const;

export type Lead = {
  id: string;
  name: string;
  contact: string;
  about: string; // the job or product they asked about
  source: keyof typeof SOURCES;
  status: keyof typeof STATUSES;
  addedAt: string;
};

const leadsFile = (businessId: string) => dataFile(`${businessId}/leads.json`);

export const readLeads = async (businessId: string, file = leadsFile(businessId)) => (await readLocal<Lead[]>(file)) ?? [];

async function save(file: string, leads: Lead[]) {
  await mkdir(path.dirname(file), { recursive: true });
  await writeFile(file, JSON.stringify(leads, null, 2), { mode: 0o600 });
}

const has = <T extends object>(options: T, value: string): value is string & keyof T => Object.hasOwn(options, value);

// false when there is no name or the source is not one of the list.
export async function addLead(businessId: string, input: { name: string; contact: string; about: string; source: string }, file = leadsFile(businessId)) {
  const name = input.name.trim().slice(0, 100);
  if (!name || !has(SOURCES, input.source)) return false;
  const lead: Lead = {
    id: crypto.randomUUID(),
    name,
    contact: input.contact.trim().slice(0, 100),
    about: input.about.trim().slice(0, 100),
    source: input.source,
    status: "new",
    addedAt: new Date().toISOString(),
  };
  await save(file, [lead, ...(await readLeads(businessId, file))]);
  return true;
}

export async function setLeadStatus(businessId: string, id: string, status: string, file = leadsFile(businessId)) {
  if (!has(STATUSES, status)) return;
  await save(file, (await readLeads(businessId, file)).map((l) => (l.id === id ? { ...l, status } : l)));
}

export async function deleteLead(businessId: string, id: string, file = leadsFile(businessId)) {
  await save(file, (await readLeads(businessId, file)).filter((l) => l.id !== id));
}

// Leads that came from an ad in the last 90 days, leaving out those marked as not a fit.
export const adLeads = (leads: Lead[], now = new Date()) =>
  leads.filter((l) => l.source === "ad" && l.status !== "no" && now.getTime() - Date.parse(l.addedAt) < 90 * 86_400_000).length;
