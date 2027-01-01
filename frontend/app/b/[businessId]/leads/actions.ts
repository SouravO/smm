"use server";

import { redirect } from "next/navigation";
import { savedBusiness } from "@/lib/action";
import { addLead, deleteLead, setLeadStatus } from "@/lib/leads";

const text = (formData: FormData, field: string) => String(formData.get(field) ?? "");

export async function add(formData: FormData) {
  const business = await savedBusiness(formData);
  const ok = await addLead(business.id, {
    name: text(formData, "name"),
    contact: text(formData, "contact"),
    about: text(formData, "about"),
    source: text(formData, "source"),
  });
  redirect(`/b/${business.id}/leads${ok ? "" : "?error=1"}`);
}

export async function update(formData: FormData) {
  const business = await savedBusiness(formData);
  await setLeadStatus(business.id, text(formData, "id"), text(formData, "status"));
  redirect(`/b/${business.id}/leads`);
}

export async function remove(formData: FormData) {
  const business = await savedBusiness(formData);
  await deleteLead(business.id, text(formData, "id"));
  redirect(`/b/${business.id}/leads`);
}
