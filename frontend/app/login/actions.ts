"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { DUMMY_USER, SESSION_COOKIE } from "@/lib/auth";
import { businesses } from "@/lib/sample-data";

export async function signIn(_error: string, formData: FormData) {
  if (formData.get("username") !== DUMMY_USER.username || formData.get("password") !== DUMMY_USER.password) {
    return "Wrong username or password.";
  }
  (await cookies()).set(SESSION_COOKIE, "1", { httpOnly: true, sameSite: "lax" });
  // Not "/": a config redirect after a Server Action leaves the address at "/".
  redirect(`/b/${businesses[0].id}`);
}

export async function signOut() {
  (await cookies()).delete(SESSION_COOKIE);
  redirect("/login");
}
