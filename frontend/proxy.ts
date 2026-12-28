import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE, usesSupabase } from "@/lib/auth";

export async function proxy(request: NextRequest) {
  const open = request.nextUrl.pathname === "/login";
  const toLogin = () => NextResponse.redirect(new URL("/login", request.url));
  if (!usesSupabase()) return open || request.cookies.has(SESSION_COOKIE) ? NextResponse.next() : toLogin();

  let response = NextResponse.next({ request });
  let authHeaders: Record<string, string> = {}; // stop auth cookies being cached
  const supabase = createServerClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll: (cookiesToSet, headers) => {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
        authHeaders = headers;
        Object.entries(headers).forEach(([key, value]) => response.headers.set(key, value));
      },
    },
  });

  // Keep this directly after createServerClient: it also refreshes the session.
  const { data } = await supabase.auth.getClaims();
  if (data?.claims || open) return response;

  const redirect = toLogin();
  response.cookies.getAll().forEach((cookie) => redirect.cookies.set(cookie));
  Object.entries(authHeaders).forEach(([key, value]) => redirect.headers.set(key, value));
  return redirect;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
