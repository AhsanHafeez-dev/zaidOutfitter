import "server-only";
import { getPrisma } from "./db";
import { roundPkr, normalizePhone } from "./format";
import { getSettings } from "./settings";
import { getCartQuote } from "./store";
import { randomBytes } from "node:crypto";
import { Prisma } from "@prisma/client";

function trackingNumber() {
  const part = () => randomBytes(2).toString("hex").toUpperCase();
  return `APX-${part()}${part().slice(0, 1)}-${part()}${part().slice(0, 1)}`.slice(0, 15).replace(/[^A-Z0-9-]/g, "");
}

function cleanTracking(value: string) {
  return value.trim().toUpperCase();
}

export async function createOrder(input: {
  fullName: string;
  phone: string;
  email?: string;
  city: string;
  address: string;
  street: string;
  landmark?: string;
  paymentMethod: "NAYAPAY" | "COD";
  couponCode?: string;
  transactionId?: string;
  items: { productId: string; variantId: string; quantity: number }[];
  paymentProofFileKey?: string;
}) {
  const settings = await getSettings();
  const quote = await getCartQuote({
    items: input.items,
    couponCode: input.couponCode,
    city: input.city,
    paymentMethod: input.paymentMethod,
  });

  if (quote.lines.length === 0) throw new Error("Your cart is empty.");
  if (!quote.allAvailable) throw new Error(quote.changes[0] || "Some items are no longer available.");
  if (input.couponCode && quote.couponError) throw new Error(quote.couponError);
  if (input.paymentMethod === "NAYAPAY" && !input.paymentProofFileKey) {
    throw new Error("Please upload your NayaPay payment screenshot before placing the order.");
  }

  for (let attempt = 0; attempt < 5; attempt++) {
    const tracking = trackingNumber();
    try {
      const order = await getPrisma().$transaction(async (tx) => {
        // Re-check stock/coupon inside transaction.
        for (const line of quote.lines) {
          const updated = await tx.variant.updateMany({
            where: { id: line.variantId, productId: line.productId, isActive: true, stock: { gte: line.quantity }, product: { status: "PUBLISHED", deletedAt: null } },
            data: { stock: { decrement: line.quantity } },
          });
          if (updated.count !== 1) {
            throw new Error(`${line.productName} (${line.color || "Standard"}${line.size ? ` / ${line.size}` : ""}) is no longer available in the requested quantity.`);
          }
        }

        let couponId: string | null = null;
        let couponCode: string | null = null;
        let couponDiscount = quote.couponDiscount;
        if (quote.coupon) {
          const couponUsed = await tx.coupon.updateMany({
            where: {
              id: quote.coupon.id,
              code: quote.coupon.code,
              isActive: true,
              usedCount: { lt: (await tx.coupon.findUniqueOrThrow({ where: { id: quote.coupon.id } })).usageLimit },
              AND: [
                { OR: [{ startsAt: null }, { startsAt: { lte: new Date() } }] },
                { OR: [{ expiresAt: null }, { expiresAt: { gte: new Date() } }] },
              ],
            },
            data: { usedCount: { increment: 1 } },
          });
          if (couponUsed.count !== 1) throw new Error("This coupon is no longer available.");
          couponId = quote.coupon.id;
          couponCode = quote.coupon.code;
          // Recompute discount against locked quote using coupon value.
          const eligible = quote.lines.filter((l) => l.productId === quote.coupon!.productId);
          if (eligible.length === 0) throw new Error("This coupon does not apply to the items in your cart.");
          if (quote.coupon.type === "PERCENT") {
            couponDiscount = eligible.reduce((s, l) => s + roundPkr((l.unitFinal * quote.coupon!.value) / 100) * l.quantity, 0);
          } else {
            couponDiscount = Math.min(quote.coupon.value, eligible.reduce((s, l) => s + l.lineTotal, 0));
          }
          couponDiscount = Math.max(0, Math.min(couponDiscount, quote.subtotal - quote.productDiscount));
        } else {
          couponDiscount = 0;
        }

        const total = Math.max(0, quote.subtotal - quote.productDiscount - couponDiscount + quote.codSurcharge);
        const paymentStatus = input.paymentMethod === "NAYAPAY" ? "AWAITING_VERIFICATION" : "DUE_ON_DELIVERY";

        const created = await tx.order.create({
          data: {
            trackingNumber: tracking,
            customerName: input.fullName,
            phone: normalizePhone(input.phone),
            email: input.email || null,
            city: input.city,
            address: input.address,
            street: input.street,
            landmark: input.landmark || "",
            paymentMethod: input.paymentMethod,
            paymentStatus,
            status: "PENDING",
            subtotal: quote.subtotal,
            productDiscount: quote.productDiscount,
            couponId,
            couponCode,
            couponDiscount,
            codSurcharge: quote.codSurcharge,
            total,
            items: {
              create: quote.lines.map((line) => ({
                productId: line.productId,
                variantId: line.variantId,
                categoryId: line.categoryId,
                productName: line.productName,
                categoryName: line.categoryName,
                color: line.color,
                size: line.size,
                imageUrl: line.imageUrl,
                unitPrice: line.unitOriginal,
                unitDiscount: line.unitDiscount,
                unitCost: line.unitCost,
                quantity: line.quantity,
                lineTotal: line.lineTotal,
              })),
            },
            paymentProofs: input.paymentProofFileKey ? {
              create: {
                fileKey: input.paymentProofFileKey,
                transactionId: input.transactionId || null,
                status: "AWAITING_VERIFICATION",
              },
            } : undefined,
            statusHistory: {
              create: { status: "PENDING", note: "Order placed.", changedBy: "customer" },
            },
          },
          include: { items: true },
        });

        // ensure settings exist (side effect) and keep reference for lints
        void settings;
        return created;
      }, { isolationLevel: Prisma.TransactionIsolationLevel.Serializable });

      return order;
    } catch (err: any) {
      if (err?.code === "P2002" && err?.meta?.target?.includes?.("trackingNumber")) continue;
      throw err;
    }
  }
  throw new Error("Could not generate a unique tracking number. Please try again.");
}

export async function getOrderByTracking(trackingNumber: string) {
  return getPrisma().order.findUnique({
    where: { trackingNumber: cleanTracking(trackingNumber) },
    include: {
      items: true,
      paymentProofs: { orderBy: { uploadedAt: "desc" } },
      statusHistory: { orderBy: { createdAt: "asc" } },
    },
  });
}

export async function getPublicTracking(trackingNumber: string) {
  const order = await getOrderByTracking(trackingNumber);
  if (!order) return null;
  return {
    trackingNumber: order.trackingNumber,
    status: order.status,
    paymentStatus: order.paymentStatus,
    paymentMethod: order.paymentMethod,
    createdAt: order.createdAt,
    subtotal: order.subtotal,
    productDiscount: order.productDiscount,
    couponDiscount: order.couponDiscount,
    codSurcharge: order.codSurcharge,
    total: order.total,
    items: order.items.map((i) => ({ productName: i.productName, color: i.color, size: i.size, quantity: i.quantity, lineTotal: i.lineTotal, imageUrl: i.imageUrl })),
    timeline: order.statusHistory.map((h) => ({ status: h.status, note: h.note, createdAt: h.createdAt })),
    latestProofStatus: order.paymentProofs[0]?.status ?? null,
    latestProofRejectReason: order.paymentProofs[0]?.rejectReason ?? null,
  };
}

export async function getReceipt(trackingNumber: string) {
  const order = await getOrderByTracking(trackingNumber);
  if (!order) return null;
  return order;
}

export async function addPaymentProof(input: { trackingNumber: string; phone: string; fileKey: string; transactionId?: string }) {
  const order = await getOrderByTracking(input.trackingNumber);
  if (!order) throw new Error("Order not found.");
  if (normalizePhone(order.phone) !== normalizePhone(input.phone)) throw new Error("Order not found.");
  if (order.paymentMethod !== "NAYAPAY") throw new Error("This order does not accept a NayaPay proof.");
  if (order.paymentStatus === "VERIFIED" || order.paymentStatus === "PAID") throw new Error("This payment is already verified.");

  return getPrisma().$transaction(async (tx) => {
    await tx.paymentProof.updateMany({ where: { orderId: order.id, status: "AWAITING_VERIFICATION" }, data: { status: "REJECTED", rejectReason: "Replaced by a newer proof.", reviewedAt: new Date() } });
    const proof = await tx.paymentProof.create({ data: { orderId: order.id, fileKey: input.fileKey, transactionId: input.transactionId || null, status: "AWAITING_VERIFICATION" } });
    await tx.order.update({ where: { id: order.id }, data: { paymentStatus: "AWAITING_VERIFICATION" } });
    await tx.orderStatusHistory.create({ data: { orderId: order.id, status: order.status, note: "Customer uploaded a new payment proof.", changedBy: "customer" } });
    return proof;
  });
}
