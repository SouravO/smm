import { cookies } from "next/headers";
import { NextResponse, type NextRequest } from "next/server";
import { config, connect, ORIGIN, saveConnection } from "@/lib/meta";
import { requireSignIn } from "@/lib/session";

export async function GET(request: NextRequest) {
  await requireSignIn();
  const jar = await cookies();
  const state = jar.get("meta-state")?.value;
  jar.delete("meta-state");
  const query = request.nextUrl.searchParams;
  const back = (result: string) => NextResponse.redirect(new URL(`/businesses?meta=${result}`, ORIGIN));

  const meta = config();
  if (!meta || !state || query.get("state") !== state) return back("failed");
  const code = query.get("code");
  if (!code) return back("cancelled");
  try {
    await saveConnection(await connect(meta, code));
    return back("connected");
  } catch (error) {
    console.error("Meta connect:", (error as Error).message);
    return back("failed");
  }
}
