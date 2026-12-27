import { connection, NextResponse, type NextRequest } from "next/server";
import { readBusinesses } from "@/lib/businesses";

export async function GET(request: NextRequest) {
  await connection();
  const [first] = await readBusinesses();
  return NextResponse.redirect(new URL(first ? `/b/${first.id}` : "/businesses", request.url));
}
