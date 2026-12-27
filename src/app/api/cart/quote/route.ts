import { NextResponse } from "next/server";
import { cartQuoteSchema } from "@/lib/validation";
import { getCartQuote } from "@/lib/store";
import { handleApiError } from "@/lib/api";
import { rateLimit, clientIp } from "@/lib/rate-limit";

export async function POST(request: Request) {
  try {
    const rl = rateLimit(`quote:${clientIp(request)}`, 60, 60_000);
    if (!rl.ok) return NextResponse.json({ error: { code: "RATE_LIMIT", message: "Too many requests. Please wait." } }, { status: 429 });
    const body = cartQuoteSchema.parse(await request.json());
    const quote = await getCartQuote(body);
    return NextResponse.json(quote);
  } catch (err) {
    return handleApiError(err);
  }
}
