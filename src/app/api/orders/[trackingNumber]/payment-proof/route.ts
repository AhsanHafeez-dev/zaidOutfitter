import { NextResponse } from "next/server";
import { addPaymentProof } from "@/lib/orders";
import { saveImageUpload } from "@/lib/storage";
import { handleApiError, apiError } from "@/lib/api";
import { rateLimit, clientIp } from "@/lib/rate-limit";

export async function POST(request: Request, { params }: { params: Promise<{ trackingNumber: string }> }) {
  try {
    const rl = rateLimit(`proof:${clientIp(request)}`, 10, 60_000);
    if (!rl.ok) return apiError("RATE_LIMIT", "Too many attempts. Please wait.", 429);
    const { trackingNumber } = await params;
    const form = await request.formData();
    const phone = String(form.get("phone") || "");
    const transactionId = String(form.get("transactionId") || "") || undefined;
    const proof = form.get("paymentProof");
    if (!(proof instanceof File) || proof.size === 0) return apiError("VALIDATION_ERROR", "Upload a payment screenshot (JPG, PNG, or WebP).", 400);
    const saved = await saveImageUpload(proof, "payments");
    await addPaymentProof({ trackingNumber, phone, fileKey: saved.url, transactionId });
    return NextResponse.json({ ok: true });
  } catch (err) {
    return handleApiError(err);
  }
}
