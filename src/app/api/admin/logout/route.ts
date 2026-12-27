import { NextResponse } from "next/server";
import { clearAdminSession, assertSameOrigin } from "@/lib/auth";

export async function POST(request: Request) {
  if (!assertSameOrigin(request)) return NextResponse.json({ error: { code: "FORBIDDEN", message: "Invalid request origin." } }, { status: 403 });
  await clearAdminSession();
  return NextResponse.json({ ok: true });
}
