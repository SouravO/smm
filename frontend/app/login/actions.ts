"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { DUMMY_USER, SESSION_COOKIE, usesSupabase } from "@/lib/auth";
import { readBusinesses } from "@/lib/businesses";
import { createClient } from "@/lib/supabase";

export async function signIn(_error: string, formData: FormData) {
  const username = String(formData.get("username"));
  const password = String(formData.get("password"));
  if (usesSupabase()) {
    const { error } = await (await createClient()).auth.signInWithPassword({ email: username, password });
    // One message for wrong credentials, so it does not reveal which emails exist.
    if (error) return error.code === "invalid_credentials" ? "Wrong email or password." : "Could not sign in. Try again.";
  } else {
    if (username !== DUMMY_USER.username || password !== DUMMY_USER.password) return "Wrong username or password.";
    (await cookies()).set(SESSION_COOKIE, "1", { httpOnly: true, sameSite: "lax" });
  }
  // Not "/": a redirect from "/" after a Server Action leaves the address at "/".
  const [first] = await readBusinesses();
  redirect(first ? `/b/${first.id}` : "/businesses");
}

export async function signOut() {
  if (usesSupabase()) await (await createClient()).auth.signOut({ scope: "local" });
  else (await cookies()).delete(SESSION_COOKIE);
  redirect("/login");
}
