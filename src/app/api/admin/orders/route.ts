import { NextResponse } from "next/server";
import { getPrisma } from "@/lib/db";
import { requireAdminApi } from "@/lib/auth";
import { apiError } from "@/lib/api";

export async function GET(request: Request) {
  const admin = await requireAdminApi();
  if (!admin) return apiError("UNAUTHORIZED", "Admin login required.", 401);

  const url = new URL(request.url);
  const status = url.searchParams.get("status") || undefined;
  const paymentStatus = url.searchParams.get("paymentStatus") || undefined;
  const q = url.searchParams.get("q")?.trim() || undefined;

  const orders = await getPrisma().order.findMany({
    where: {
      ...(status && status !== "ALL" ? { status: status as any } : {}),
      ...(paymentStatus && paymentStatus !== "ALL" ? { paymentStatus: paymentStatus as any } : {}),
      ...(q
        ? {
            OR: [
              { trackingNumber: { contains: q, mode: "insensitive" } },
              { customerName: { contains: q, mode: "insensitive" } },
              { phone: { contains: q, mode: "insensitive" } },
              { city: { contains: q, mode: "insensitive" } },
            ],
          }
        : {}),
    },
    include: {
      items: true,
      paymentProofs: { orderBy: { uploadedAt: "desc" } },
      statusHistory: { orderBy: { createdAt: "desc" } },
    },
    orderBy: { createdAt: "desc" },
    take: 200,
  });

  return NextResponse.json({ orders });
}
