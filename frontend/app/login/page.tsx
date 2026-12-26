"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { signIn } from "./actions";

const input = "mt-1 w-full rounded-md border bg-background px-2 py-1.5 text-sm";

export default function LoginPage() {
  const [error, action, pending] = useActionState(signIn, "");
  return (
    <main className="mx-auto flex min-h-dvh max-w-xs flex-col justify-center px-4">
      <h1 className="text-lg font-semibold tracking-tight">Sign in to Marketing OS</h1>
      <p className="mt-1 text-[13px] text-muted-foreground">Temporary login until the MVP.</p>
      <form action={action} className="mt-6 flex flex-col gap-4 text-[13px]">
        <label>
          Username
          <input className={input} name="username" autoComplete="username" required />
        </label>
        <label>
          Password
          <input className={input} name="password" type="password" autoComplete="current-password" required />
        </label>
        <p role="alert" className="text-destructive empty:hidden">{error}</p>
        <Button type="submit" disabled={pending}>{pending ? "Signing in…" : "Sign in"}</Button>
      </form>
    </main>
  );
}
