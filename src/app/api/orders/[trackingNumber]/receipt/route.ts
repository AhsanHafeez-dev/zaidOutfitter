import { NextResponse } from "next/server";
import { getReceipt } from "@/lib/orders";
import { canAccessReceipt } from "@/lib/auth";
import { normalizePhone } from "@/lib/format";

export async function GET(request: Request, { params }: { params: Promise<{ trackingNumber: string }> }) {
  const { trackingNumber } = await params;
  const phone = new URL(request.url).searchParams.get("phone") || "";
  const order = await getReceipt(trackingNumber);
  if (!order) return NextResponse.json({ error: { code: "NOT_FOUND", message: "Order not found" } }, { status: 404 });

  const sessionOk = await canAccessReceipt(trackingNumber);
  const phoneOk = phone && normalizePhone(phone) === normalizePhone(order.phone);
  if (!sessionOk && !phoneOk) {
    return NextResponse.json({ error: { code: "FORBIDDEN", message: "Enter the mobile number used for this order." } }, { status: 403 });
  }

  return NextResponse.json({
    receipt: {
      storeName: "Apex Shoes",
      trackingNumber: order.trackingNumber,
      createdAt: order.createdAt,
      customer: { name: order.customerName, phone: order.phone, email: order.email, city: order.city, address: order.address, street: order.street, landmark: order.landmark },
      items: order.items,
      subtotal: order.subtotal,
      productDiscount: order.productDiscount,
      couponCode: order.couponCode,
      couponDiscount: order.couponDiscount,
      codSurcharge: order.codSurcharge,
      total: order.total,
      paymentMethod: order.paymentMethod,
      paymentStatus: order.paymentStatus,
      status: order.status,
    },
  });
}
