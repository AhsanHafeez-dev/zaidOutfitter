import { NextResponse } from "next/server";
import { getPrisma } from "@/lib/db";
import { requireAdminApi, assertSameOrigin } from "@/lib/auth";
import { handleApiError, apiError } from "@/lib/api";

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    if (!assertSameOrigin(request)) return apiError("FORBIDDEN", "Invalid request origin.", 403);
    const admin = await requireAdminApi();
    if (!admin) return apiError("UNAUTHORIZED", "Admin login required.", 401);

    const { id } = await params;
    const prisma = getPrisma();
    const order = await prisma.$transaction(async (tx) => {
      const existing = await tx.order.findUnique({ where: { id } });
      if (!existing) throw new Error("Order not found.");
      await tx.paymentProof.updateMany({
        where: { orderId: id, status: "AWAITING_VERIFICATION" },
        data: { status: "VERIFIED", reviewedAt: new Date() },
      });
      const updated = await tx.order.update({
        where: { id },
        data: { paymentStatus: "VERIFIED", ...(existing.status === "PENDING" ? { status: "CONFIRMED" } : {}) },
        include: {
          items: true,
          paymentProofs: { orderBy: { uploadedAt: "desc" } },
          statusHistory: { orderBy: { createdAt: "desc" } },
        },
      });
      await tx.orderStatusHistory.create({
        data: { orderId: id, status: updated.status, note: "Payment proof verified.", changedBy: admin.email },
      });
      return updated;
    });

    return NextResponse.json({ order });
  } catch (err) {
    return handleApiError(err);
  }
}
