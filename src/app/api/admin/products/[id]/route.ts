import { NextResponse } from "next/server";
import { getPrisma } from "@/lib/db";
import { requireAdminApi, assertSameOrigin } from "@/lib/auth";
import { handleApiError, apiError } from "@/lib/api";
import { productSchema, variantSchema } from "@/lib/validation";
import { slugify } from "@/lib/format";
import { z } from "zod";

const patchProductBodySchema = productSchema.partial().extend({
  images: z
    .array(z.object({ url: z.string().trim().min(1).max(1000), isMain: z.boolean().optional().default(false) }))
    .optional(),
  variants: z.array(variantSchema).optional(),
});

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const admin = await requireAdminApi();
  if (!admin) return apiError("UNAUTHORIZED", "Admin login required.", 401);
  const { id } = await params;
  const product = await getPrisma().product.findFirst({
    where: { id, deletedAt: null },
    include: { category: true, images: { orderBy: { sortOrder: "asc" } }, variants: true, _count: { select: { coupons: true } } },
  });
  if (!product) return apiError("NOT_FOUND", "Product not found.", 404);
  return NextResponse.json({ product });
}

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    if (!assertSameOrigin(request)) return apiError("FORBIDDEN", "Invalid request origin.", 403);
    const admin = await requireAdminApi();
    if (!admin) return apiError("UNAUTHORIZED", "Admin login required.", 401);

    const { id } = await params;
    const prisma = getPrisma();
    const existing = await prisma.product.findFirst({ where: { id, deletedAt: null }, include: { variants: true } });
    if (!existing) return apiError("NOT_FOUND", "Product not found.", 404);

    const parsed = patchProductBodySchema.parse(await request.json());

    let slug = existing.slug;
    if (parsed.slug && slugify(parsed.slug) !== existing.slug) {
      const candidate = slugify(parsed.slug);
      const clash = await prisma.product.findFirst({ where: { slug: candidate, id: { not: id } } });
      if (clash) return apiError("CONFLICT", "A product with this slug already exists.", 409);
      slug = candidate;
    }

    const updated = await prisma.$transaction(async (tx) => {
      await tx.product.update({
        where: { id },
        data: {
          ...(parsed.name !== undefined ? { name: parsed.name } : {}),
          slug,
          ...(parsed.categoryId !== undefined ? { categoryId: parsed.categoryId } : {}),
          ...(parsed.description !== undefined ? { description: parsed.description } : {}),
          ...(parsed.basePrice !== undefined ? { basePrice: parsed.basePrice } : {}),
          ...(parsed.costPrice !== undefined ? { costPrice: parsed.costPrice } : {}),
          ...(parsed.discountType !== undefined
            ? { discountType: parsed.discountType, discountValue: parsed.discountType ? (parsed.discountValue ?? 0) : null }
            : parsed.discountValue !== undefined
              ? { discountValue: parsed.discountValue }
              : {}),
          ...(parsed.discountStart !== undefined ? { discountStart: parsed.discountStart ? new Date(parsed.discountStart) : null } : {}),
          ...(parsed.discountEnd !== undefined ? { discountEnd: parsed.discountEnd ? new Date(parsed.discountEnd) : null } : {}),
          ...(parsed.status !== undefined ? { status: parsed.status } : {}),
        },
      });

      if (parsed.images !== undefined) {
        await tx.productImage.deleteMany({ where: { productId: id } });
        if (parsed.images.length > 0) {
          const hasMain = parsed.images.some((x) => x.isMain);
          await tx.productImage.createMany({
            data: parsed.images.map((img, idx) => ({
              productId: id,
              url: img.url,
              sortOrder: idx,
              isMain: hasMain ? img.isMain : idx === 0,
            })),
          });
        }
      }

      if (parsed.variants !== undefined) {
        const keepIds = new Set(parsed.variants.map((v) => v.id).filter(Boolean) as string[]);
        const toRemove = existing.variants.filter((v) => !keepIds.has(v.id)).map((v) => v.id);
        if (toRemove.length > 0) {
          await tx.variant.deleteMany({ where: { id: { in: toRemove }, productId: id } });
        }
        for (const v of parsed.variants) {
          const data = {
            color: v.color || "",
            size: v.size || "",
            price: v.price ?? null,
            costPrice: v.costPrice ?? null,
            imageUrl: v.imageUrl || null,
            stock: v.stock ?? 0,
            sku: v.sku,
            isActive: v.isActive ?? true,
          };
          if (v.id && existing.variants.some((ev) => ev.id === v.id)) {
            await tx.variant.update({ where: { id: v.id }, data });
          } else {
            await tx.variant.create({ data: { productId: id, ...data } });
          }
        }
      }

      return tx.product.findUniqueOrThrow({
        where: { id },
        include: { category: true, images: { orderBy: { sortOrder: "asc" } }, variants: true, _count: { select: { coupons: true } } },
      });
    });

    return NextResponse.json({ product: updated });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    if (!assertSameOrigin(request)) return apiError("FORBIDDEN", "Invalid request origin.", 403);
    const admin = await requireAdminApi();
    if (!admin) return apiError("UNAUTHORIZED", "Admin login required.", 401);

    const { id } = await params;
    const prisma = getPrisma();
    const existing = await prisma.product.findFirst({ where: { id, deletedAt: null } });
    if (!existing) return apiError("NOT_FOUND", "Product not found.", 404);

    // Soft-delete preserves past orders & dashboard stats.
    await prisma.product.update({
      where: { id },
      data: { deletedAt: new Date(), status: "DRAFT" },
    });

    return NextResponse.json({ ok: true, id });
  } catch (err) {
    return handleApiError(err);
  }
}
