"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { config, loginUrl, ORIGIN, removeConnection } from "@/lib/meta";
import { requireSignIn } from "@/lib/session";

export async function connectMeta() {
  await requireSignIn();
  const meta = config();
  if (!meta) throw new Error("Meta login is not configured");
  const state = crypto.randomUUID();
  (await cookies()).set("meta-state", state, { httpOnly: true, sameSite: "lax", secure: ORIGIN.startsWith("https:"), maxAge: 600 });
  redirect(loginUrl(meta, state));
}

export async function disconnectMeta(formData: FormData) {
  await requireSignIn();
  await removeConnection(String(formData.get("userId")));
  revalidatePath("/businesses");
}
