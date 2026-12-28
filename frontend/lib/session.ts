import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { SESSION_COOKIE, usesSupabase } from "./auth";
import { createClient } from "./supabase";

// Server actions can be called directly, so each one checks for itself.
export async function requireSignIn() {
  if (usesSupabase()) {
    const { data } = await (await createClient()).auth.getClaims(); // verifies the token, unlike reading the cookie
    if (!data?.claims) redirect("/login");
  } else if (!(await cookies()).has(SESSION_COOKIE)) redirect("/login");
}
