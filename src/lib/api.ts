import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { zodError } from "./validation";

export function apiError(code: string, message: string, status = 400, fields?: Record<string, string>) {
  return NextResponse.json({ error: { code, message, fields } }, { status });
}

export function apiOk<T>(data: T, status = 200) {
  return NextResponse.json(data, { status });
}

export function handleApiError(err: unknown) {
  if (err instanceof ZodError) return NextResponse.json(zodError(err), { status: 400 });
  if (err instanceof Error) {
    const msg = err.message || "Something went wrong.";
    if (msg.includes("DATABASE_URL")) return apiError("CONFIG_ERROR", msg, 500);
    return apiError("BAD_REQUEST", msg, 400);
  }
  return apiError("INTERNAL_ERROR", "Something went wrong.", 500);
}
