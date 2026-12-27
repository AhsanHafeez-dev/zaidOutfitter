import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import bcrypt from "bcryptjs";
import { createHmac, timingSafeEqual } from "node:crypto";
import { getPrisma } from "./db";

export const ADMIN_COOKIE = "apex_admin";
export const RECEIPT_COOKIE = "apex_receipt";

interface AdminSession {
  adminId: string;
  email: string;
  exp: number;
}

interface ReceiptSession {
  trackingNumbers: string[];
  exp: number;
}

function secret(): string {
  return process.env.SESSION_SECRET || "apex-local-development-secret-change-me";
}

function sign(payload: object): string {
  const body = Buffer.from(JSON.stringify(payload)).toString("base64url");
  const sig = createHmac("sha256", secret()).update(body).digest("base64url");
  return `${body}.${sig}`;
}

function verify<T>(token: string | undefined): T | null {
  if (!token) return null;
  const [body, sig] = token.split(".");
  if (!body || !sig) return null;
  const expected = createHmac("sha256", secret()).update(body).digest("base64url");
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  try {
    return JSON.parse(Buffer.from(body, "base64url").toString("utf8")) as T;
  } catch {
    return null;
  }
}

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 12);
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

export async function createAdminSession(admin: { id: string; email: string }) {
  const token = sign({ adminId: admin.id, email: admin.email, exp: Math.floor(Date.now() / 1000) + 60 * 60 * 24 * 7 } satisfies AdminSession);
  const store = await cookies();
  store.set(ADMIN_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
}

export async function clearAdminSession() {
  const store = await cookies();
  store.delete(ADMIN_COOKIE);
}

export async function getAdminSession(): Promise<AdminSession | null> {
  const store = await cookies();
  const session = verify<AdminSession>(store.get(ADMIN_COOKIE)?.value);
  if (!session || session.exp < Math.floor(Date.now() / 1000)) return null;
  return session;
}

export async function requireAdmin() {
  const session = await getAdminSession();
  if (!session) redirect("/admin/login");
  const admin = await getPrisma().admin.findUnique({ where: { id: session.adminId }, select: { id: true, email: true } });
  if (!admin) redirect("/admin/login");
  return admin;
}

export async function requireAdminApi() {
  const session = await getAdminSession();
  if (!session) return null;
  const admin = await getPrisma().admin.findUnique({ where: { id: session.adminId }, select: { id: true, email: true } });
  return admin;
}

export async function grantReceiptAccess(trackingNumber: string) {
  const store = await cookies();
  const existing = verify<ReceiptSession>(store.get(RECEIPT_COOKIE)?.value);
  const list = new Set(existing?.trackingNumbers ?? []);
  list.add(trackingNumber.toUpperCase());
  const token = sign({ trackingNumbers: [...list].slice(-20), exp: Math.floor(Date.now() / 1000) + 60 * 60 * 24 * 30 } satisfies ReceiptSession);
  store.set(RECEIPT_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });
}

export async function canAccessReceipt(trackingNumber: string): Promise<boolean> {
  const store = await cookies();
  const session = verify<ReceiptSession>(store.get(RECEIPT_COOKIE)?.value);
  if (!session || session.exp < Math.floor(Date.now() / 1000)) return false;
  return session.trackingNumbers.includes(trackingNumber.toUpperCase());
}

export function assertSameOrigin(request: Request): boolean {
  const origin = request.headers.get("origin");
  const host = request.headers.get("host");
  if (!origin || !host) {
    // Allow non-browser/server-side calls with no origin only when sec-fetch-site is same-origin.
    const sfs = request.headers.get("sec-fetch-site");
    return sfs === "same-origin" || sfs === "same-site" || (!origin && !sfs);
  }
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}
