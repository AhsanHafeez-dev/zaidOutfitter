import { NextResponse } from "next/server";
import { getPrisma } from "@/lib/db";
import { requireAdminApi, assertSameOrigin } from "@/lib/auth";
import { handleApiError, apiError } from "@/lib/api";
import { categorySchema } from "@/lib/validation";
import { slugify } from "@/lib/format";
import { getAdminCategories } from "@/lib/store";

export async function GET() {
  const admin = await requireAdminApi();
  if (!admin) return apiError("UNAUTHORIZED", "Admin login required.", 401);
  const categories = await getAdminCategories();
  return NextResponse.json({ categories });
}

export async function POST(request: Request) {
  try {
    if (!assertSameOrigin(request)) return apiError("FORBIDDEN", "Invalid request origin.", 403);
    const admin = await requireAdminApi();
    if (!admin) return apiError("UNAUTHORIZED", "Admin login required.", 401);

    const parsed = categorySchema.parse(await request.json());
    const slug = slugify(parsed.slug || parsed.name);
    const category = await getPrisma().category.create({
      data: {
        name: parsed.name,
        slug,
        description: parsed.description || "",
        imageUrl: parsed.imageUrl || "",
        sortOrder: parsed.sortOrder ?? 0,
        isVisible: parsed.isVisible ?? true,
      },
      include: { _count: { select: { products: true } } },
    });
    return NextResponse.json({ category }, { status: 201 });
  } catch (err) {
    return handleApiError(err);
  }
}
