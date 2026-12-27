import { NextResponse } from "next/server";
import { getPublicTracking } from "@/lib/orders";
import { rateLimit, clientIp } from "@/lib/rate-limit";

export async function GET(request: Request, { params }: { params: Promise<{ trackingNumber: string }> }) {
  const rl = rateLimit(`track:${clientIp(request)}`, 30, 60_000);
  if (!rl.ok) return NextResponse.json({ error: { code: "RATE_LIMIT", message: "Too many attempts. Please wait." } }, { status: 429 });
  const { trackingNumber } = await params;
  const order = await getPublicTracking(trackingNumber);
  if (!order) return NextResponse.json({ error: { code: "NOT_FOUND", message: "Order not found" } }, { status: 404 });
  return NextResponse.json({ order });
}
