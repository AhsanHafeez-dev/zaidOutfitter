import { NextResponse } from "next/server";
import { getPrisma } from "@/lib/db";
import { verifyPassword, createAdminSession, assertSameOrigin } from "@/lib/auth";
import { rateLimit, clientIp } from "@/lib/rate-limit";

export async function POST(request: Request) {
  const rl = rateLimit(`admin-login:${clientIp(request)}`, 10, 60_000);
  if (!rl.ok) return NextResponse.json({ error: { code: "RATE_LIMIT", message: "Too many attempts. Try again later." } }, { status: 429 });
  if (!assertSameOrigin(request)) return NextResponse.json({ error: { code: "FORBIDDEN", message: "Invalid request origin." } }, { status: 403 });
  const body = await request.json().catch(() => null);
  const email = String(body?.email || "").toLowerCase().trim();
  const password = String(body?.password || "");
  if (!email || !password) return NextResponse.json({ error: { code: "VALIDATION_ERROR", message: "Email and password are required." } }, { status: 400 });
  const admin = await getPrisma().admin.findUnique({ where: { email } });
  if (!admin || !(await verifyPassword(password, admin.passwordHash))) {
    return NextResponse.json({ error: { code: "INVALID_CREDENTIALS", message: "Invalid email or password." } }, { status: 401 });
  }
  await createAdminSession({ id: admin.id, email: admin.email });
  return NextResponse.json({ ok: true });
}
