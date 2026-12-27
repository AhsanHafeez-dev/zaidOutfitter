import { NextResponse } from "next/server";
import { handleApiError } from "@/lib/api";
import { checkoutSchema } from "@/lib/validation";
import { createOrder } from "@/lib/orders";
import { saveImageUpload } from "@/lib/storage";
import { grantReceiptAccess } from "@/lib/auth";
import { rateLimit, clientIp } from "@/lib/rate-limit";

export async function POST(request: Request) {
  try {
    const rl = rateLimit(`order:${clientIp(request)}`, 20, 60_000);
    if (!rl.ok) return NextResponse.json({ error: { code: "RATE_LIMIT", message: "Too many attempts. Please wait and try again." } }, { status: 429 });

    const contentType = request.headers.get("content-type") || "";
    let payload: any;
    let proofKey: string | undefined;
    let proofTx: string | undefined;

    if (contentType.includes("multipart/form-data")) {
      const form = await request.formData();
      const rawItems = form.get("items");
      payload = {
        fullName: form.get("fullName"),
        phone: form.get("phone"),
        email: form.get("email") || "",
        city: form.get("city"),
        address: form.get("address"),
        street: form.get("street"),
        landmark: form.get("landmark") || "",
        paymentMethod: form.get("paymentMethod"),
        couponCode: form.get("couponCode") || "",
        transactionId: form.get("transactionId") || "",
        items: typeof rawItems === "string" ? JSON.parse(rawItems) : [],
      };
      const proof = form.get("paymentProof");
      if (proof instanceof File && proof.size > 0) {
        const saved = await saveImageUpload(proof, "payments");
        proofKey = saved.url;
      }
      proofTx = typeof payload.transactionId === "string" ? payload.transactionId : undefined;
    } else {
      payload = await request.json();
    }

    const input = checkoutSchema.parse(payload);
    const order = await createOrder({
      ...input,
      email: input.email || undefined,
      transactionId: proofTx || input.transactionId,
      paymentProofFileKey: proofKey,
    });
    await grantReceiptAccess(order.trackingNumber);

    return NextResponse.json({
      ok: true,
      trackingNumber: order.trackingNumber,
      receiptUrl: `/order/${order.trackingNumber}/receipt`,
      trackingUrl: `/track?trackingNumber=${encodeURIComponent(order.trackingNumber)}`,
    }, { status: 201 });
  } catch (err) {
    return handleApiError(err);
  }
}
