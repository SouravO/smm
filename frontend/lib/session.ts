import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { SESSION_COOKIE } from "./auth";

// Server actions can be called directly, so each one checks for itself.
export async function requireSignIn() {
  if (!(await cookies()).has(SESSION_COOKIE)) redirect("/login");
}
