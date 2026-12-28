"use server";

import { redirect } from "next/navigation";
import { addBusiness, assignAccounts, readBusinesses } from "@/lib/businesses";
import { copyLocalData } from "@/lib/import";
import { readConnections } from "@/lib/meta";
import { requireSignIn } from "@/lib/session";

export async function add(formData: FormData) {
  await requireSignIn();
  const ok = await addBusiness(String(formData.get("name") ?? ""));
  redirect(ok ? "/businesses" : "/businesses?error=name");
}

export async function assign(formData: FormData) {
  await requireSignIn();
  const connections = await readConnections();
  const id = String(formData.get("id"));
  const current = (await readBusinesses()).find((b) => b.id === id);
  // Only accounts a login shared, or the one already saved; anything else is cleared.
  const pick = (field: "pageId" | "adAccountId", shared: { id: string }[]) =>
    [...shared.map((item) => item.id), current?.[field]].find((value) => value && value === formData.get(field));
  const ok = await assignAccounts(
    id,
    pick("pageId", connections.flatMap((c) => c.pages)),
    pick("adAccountId", connections.flatMap((c) => c.adAccounts)),
  );
  redirect(ok ? "/businesses?saved=1" : "/businesses?error=taken");
}

export async function importData() {
  await requireSignIn();
  let result = "imported";
  try {
    await copyLocalData();
  } catch (error) {
    console.error("Copy failed:", (error as Error).message);
    result = "import-failed";
  }
  redirect(`/businesses?copy=${result}`);
}
