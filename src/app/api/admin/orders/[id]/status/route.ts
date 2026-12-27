import { NextResponse } from "next/server";
import { getPrisma } from "@/lib/db";
import { requireAdminApi, assertSameOrigin } from "@/lib/auth";
import { handleApiError, apiError } from "@/lib/api";
import { z } from "zod";

const statusSchema = z.object({
  status: z.enum(["PENDING", "CONFIRMED", "SHIPPED", "DELIVERED", "CANCELLED"]),
  note: z.string().trim().max(300).optional().default(""),
});

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    if (!assertSameOrigin(request)) return apiError("FORBIDDEN", "Invalid request origin.", 403);
    const admin = await requireAdminApi();
    if (!admin) return apiError("UNAUTHORIZED", "Admin login required.", 401);

    const { id } = await params;
    const { status, note } = statusSchema.parse(await request.json());
    const prisma = getPrisma();

    const updated = await prisma.$transaction(async (tx) => {
      const order = await tx.order.findUnique({ where: { id }, include: { items: true } });
      if (!order) throw new Error("Order not found.");

      if (order.status !== "CANCELLED" && status === "CANCELLED") {
        // Restore variant stock and release coupon usage atomically.
        for (const item of order.items) {
          if (item.variantId) {
            await tx.variant.updateMany({
              where: { id: item.variantId },
              data: { stock: { increment: item.quantity } },
            });
          }
        }
        if (order.couponId) {
          await tx.coupon.updateMany({
            where: { id: order.couponId, usedCount: { gt: 0 } },
            data: { usedCount: { decrement: 1 } },
          });
        }
      }

      const nextPaymentStatus =
        order.paymentMethod === "COD" && status === "DELIVERED" ? "PAID" : order.paymentStatus;

      const saved = await tx.order.update({
        where: { id },
        data: { status, paymentStatus: nextPaymentStatus },
        include: {
          items: true,
          paymentProofs: { orderBy: { uploadedAt: "desc" } },
          statusHistory: { orderBy: { createdAt: "desc" } },
        },
      });

      await tx.orderStatusHistory.create({
        data: {
          orderId: id,
          status,
          note: note || `Status updated to ${status}.`,
          changedBy: admin.email,
        },
      });

      return saved;
    });

    return NextResponse.json({ order: updated });
  } catch (err) {
    return handleApiError(err);
  }
}
