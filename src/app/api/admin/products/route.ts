import { NextResponse } from "next/server";
import { getPrisma } from "@/lib/db";
import { requireAdminApi, assertSameOrigin } from "@/lib/auth";
import { handleApiError, apiError } from "@/lib/api";
import { productSchema, variantSchema } from "@/lib/validation";
import { slugify } from "@/lib/format";
import { getAdminProducts } from "@/lib/store";
import { z } from "zod";

const createProductBodySchema = productSchema.extend({
  images: z
    .array(z.object({ url: z.string().trim().min(1).max(1000), isMain: z.boolean().optional().default(false) }))
    .optional()
    .default([]),
  variants: z.array(variantSchema).optional().default([]),
});

export async function GET() {
  const admin = await requireAdminApi();
  if (!admin) return apiError("UNAUTHORIZED", "Admin login required.", 401);
  const products = await getAdminProducts();
  return NextResponse.json({ products });
}

export async function POST(request: Request) {
  try {
    if (!assertSameOrigin(request)) return apiError("FORBIDDEN", "Invalid request origin.", 403);
    const admin = await requireAdminApi();
    if (!admin) return apiError("UNAUTHORIZED", "Admin login required.", 401);

    const parsed = createProductBodySchema.parse(await request.json());
    const baseSlug = slugify(parsed.slug || parsed.name);
    let slug = baseSlug;
    const prisma = getPrisma();
    for (let i = 1; await prisma.product.findUnique({ where: { slug } }); i++) {
      slug = `${baseSlug}-${i + 1}`;
    }

    const images = parsed.images.length
      ? parsed.images.map((img, idx) => ({
          url: img.url,
          sortOrder: idx,
          isMain: parsed.images.some((x) => x.isMain) ? img.isMain : idx === 0,
        }))
      : [];

    const product = await prisma.product.create({
      data: {
        name: parsed.name,
        slug,
        categoryId: parsed.categoryId,
        description: parsed.description || "",
        basePrice: parsed.basePrice,
        costPrice: parsed.costPrice ?? 0,
        discountType: parsed.discountType ?? null,
        discountValue: parsed.discountType ? (parsed.discountValue ?? 0) : null,
        discountStart: parsed.discountStart ? new Date(parsed.discountStart) : null,
        discountEnd: parsed.discountEnd ? new Date(parsed.discountEnd) : null,
        status: parsed.status,
        images: { create: images },
        variants: {
          create: parsed.variants.map((v) => ({
            color: v.color || "",
            size: v.size || "",
            price: v.price ?? null,
            costPrice: v.costPrice ?? null,
            imageUrl: v.imageUrl || null,
            stock: v.stock ?? 0,
            sku: v.sku,
            isActive: v.isActive ?? true,
          })),
        },
      },
      include: { category: true, images: { orderBy: { sortOrder: "asc" } }, variants: true, _count: { select: { coupons: true } } },
    });

    return NextResponse.json({ product }, { status: 201 });
  } catch (err) {
    return handleApiError(err);
  }
}
