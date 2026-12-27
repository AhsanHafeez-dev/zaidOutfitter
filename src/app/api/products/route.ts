import { NextResponse } from "next/server";
import { getPrisma } from "@/lib/db";
import { computeUnitPrice } from "@/lib/store";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const category = url.searchParams.get("category") || undefined;
  const search = url.searchParams.get("search") || undefined;
  const color = url.searchParams.get("color") || undefined;
  const size = url.searchParams.get("size") || undefined;
  const minPrice = Number(url.searchParams.get("minPrice") || 0) || undefined;
  const maxPrice = Number(url.searchParams.get("maxPrice") || 0) || undefined;
  const sort = url.searchParams.get("sort") || "newest";
  const page = Math.max(1, Number(url.searchParams.get("page") || 1));
  const pageSize = 12;

  const where: any = {
    status: "PUBLISHED",
    deletedAt: null,
    category: { isVisible: true, ...(category ? { slug: category } : {}) },
    ...(search ? { OR: [{ name: { contains: search, mode: "insensitive" } }, { description: { contains: search, mode: "insensitive" } }] } : {}),
    ...(color || size ? { variants: { some: { isActive: true, ...(color ? { color } : {}), ...(size ? { size } : {}) } } } : {}),
  };

  const rows = await getPrisma().product.findMany({
    where,
    include: { category: true, images: { orderBy: { sortOrder: "asc" } }, variants: true },
    orderBy: sort === "price_asc" || sort === "price_desc" ? { basePrice: sort === "price_asc" ? "asc" : "desc" } : { createdAt: "desc" },
  });

  const now = new Date();
  let products = rows.map((p) => {
    const mainImage = p.images.find((i) => i.isMain)?.url || p.images[0]?.url || "/images/brand/pic.jpeg";
    const variants = p.variants.filter((v) => v.isActive).map((v) => ({ ...v, effectivePrice: computeUnitPrice(p.basePrice, v.price, p, now).final }));
    const minP = variants.length ? Math.min(...variants.map((v) => v.effectivePrice)) : p.basePrice;
    const maxP = variants.length ? Math.max(...variants.map((v) => v.effectivePrice)) : p.basePrice;
    return { id: p.id, name: p.name, slug: p.slug, category: p.category, mainImage, minPrice: minP, maxPrice: maxP, basePrice: p.basePrice, discountType: p.discountType, discountValue: p.discountValue, createdAt: p.createdAt, variants };
  });

  if (minPrice) products = products.filter((p) => p.maxPrice >= minPrice);
  if (maxPrice) products = products.filter((p) => p.minPrice <= maxPrice);
  if (sort === "price_asc") products.sort((a, b) => a.minPrice - b.minPrice);
  if (sort === "price_desc") products.sort((a, b) => b.minPrice - a.minPrice);

  const total = products.length;
  const paged = products.slice((page - 1) * pageSize, page * pageSize);
  return NextResponse.json({ products: paged, total, page, pageSize, totalPages: Math.max(1, Math.ceil(total / pageSize)) });
}
