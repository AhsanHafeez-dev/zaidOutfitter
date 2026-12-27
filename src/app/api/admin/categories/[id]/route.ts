import { NextResponse } from "next/server";
import { getPrisma } from "@/lib/db";
import { requireAdminApi, assertSameOrigin } from "@/lib/auth";
import { handleApiError, apiError } from "@/lib/api";
import { categorySchema } from "@/lib/validation";
import { slugify } from "@/lib/format";

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    if (!assertSameOrigin(request)) return apiError("FORBIDDEN", "Invalid request origin.", 403);
    const admin = await requireAdminApi();
    if (!admin) return apiError("UNAUTHORIZED", "Admin login required.", 401);

    const { id } = await params;
    const parsed = categorySchema.partial().parse(await request.json());
    const category = await getPrisma().category.update({
      where: { id },
      data: {
        ...(parsed.name !== undefined ? { name: parsed.name } : {}),
        ...(parsed.slug !== undefined ? { slug: slugify(parsed.slug) } : {}),
        ...(parsed.description !== undefined ? { description: parsed.description } : {}),
        ...(parsed.imageUrl !== undefined ? { imageUrl: parsed.imageUrl } : {}),
        ...(parsed.sortOrder !== undefined ? { sortOrder: parsed.sortOrder } : {}),
        ...(parsed.isVisible !== undefined ? { isVisible: parsed.isVisible } : {}),
      },
      include: { _count: { select: { products: true } } },
    });
    return NextResponse.json({ category });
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
    const activeCount = await prisma.product.count({ where: { categoryId: id, deletedAt: null } });
    const body = await request.json().catch(() => ({} as Record<string, string>));

    if (activeCount > 0) {
      if (body.action === "move" && body.targetCategoryId) {
        if (body.targetCategoryId === id) return apiError("VALIDATION_ERROR", "Target category must be different.", 400);
        await prisma.$transaction(async (tx) => {
          await tx.product.updateMany({ where: { categoryId: id }, data: { categoryId: body.targetCategoryId } });
          await tx.category.delete({ where: { id } });
        });
        return NextResponse.json({ ok: true, moved: activeCount });
      }
      if (body.action === "delete-all") {
        // Hide category and soft-delete its products so historical orders/stats remain intact.
        await prisma.$transaction(async (tx) => {
          await tx.product.updateMany({ where: { categoryId: id, deletedAt: null }, data: { deletedAt: new Date(), status: "DRAFT" } });
          await tx.category.update({ where: { id }, data: { isVisible: false } });
        });
        return NextResponse.json({ ok: true, softDeletedProducts: activeCount });
      }
      return apiError("CATEGORY_NOT_EMPTY", `This category has ${activeCount} active product(s). Move them or soft-delete all first.`, 409);
    }

    const totalProducts = await prisma.product.count({ where: { categoryId: id } });
    if (totalProducts > 0) {
      await prisma.category.update({ where: { id }, data: { isVisible: false } });
      return NextResponse.json({ ok: true, hidden: true });
    }
    await prisma.category.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch (err) {
    return handleApiError(err);
  }
}
