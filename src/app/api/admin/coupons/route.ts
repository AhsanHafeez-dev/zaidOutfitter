import { NextResponse } from "next/server";
import { randomBytes } from "node:crypto";
import { getPrisma } from "@/lib/db";
import { requireAdminApi, assertSameOrigin } from "@/lib/auth";
import { handleApiError, apiError } from "@/lib/api";
import { couponSchema } from "@/lib/validation";

function generateCode() {
  return `SOLEDROP-${randomBytes(3).toString("hex").toUpperCase()}`;
}

export async function GET() {
  const admin = await requireAdminApi();
  if (!admin) return apiError("UNAUTHORIZED", "Admin login required.", 401);
  const coupons = await getPrisma().coupon.findMany({
    include: { product: { select: { id: true, name: true, slug: true } } },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json({ coupons });
}

export async function POST(request: Request) {
  try {
    if (!assertSameOrigin(request)) return apiError("FORBIDDEN", "Invalid request origin.", 403);
    const admin = await requireAdminApi();
    if (!admin) return apiError("UNAUTHORIZED", "Admin login required.", 401);

    const parsed = couponSchema.parse(await request.json());
    const coupon = await getPrisma().coupon.create({
      data: {
        productId: parsed.productId,
        code: parsed.code || generateCode(),
        type: parsed.type,
        value: parsed.value,
        startsAt: parsed.startsAt ? new Date(parsed.startsAt) : null,
        expiresAt: parsed.expiresAt ? new Date(parsed.expiresAt) : null,
        usageLimit: parsed.usageLimit,
        isActive: parsed.isActive ?? true,
      },
      include: { product: { select: { id: true, name: true, slug: true } } },
    });
    return NextResponse.json({ coupon }, { status: 201 });
  } catch (err) {
    return handleApiError(err);
  }
}
