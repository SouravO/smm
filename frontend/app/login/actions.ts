"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { DUMMY_USER, SESSION_COOKIE } from "@/lib/auth";
import { readBusinesses } from "@/lib/businesses";

export async function signIn(_error: string, formData: FormData) {
  if (formData.get("username") !== DUMMY_USER.username || formData.get("password") !== DUMMY_USER.password) {
    return "Wrong username or password.";
  }
  (await cookies()).set(SESSION_COOKIE, "1", { httpOnly: true, sameSite: "lax" });
  // Not "/": a redirect from "/" after a Server Action leaves the address at "/".
  const [first] = await readBusinesses();
  redirect(first ? `/b/${first.id}` : "/businesses");
}

export async function signOut() {
  (await cookies()).delete(SESSION_COOKIE);
  redirect("/login");
}
