import type { MetadataRoute } from "next";
import { getPrisma } from "@/lib/db";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  const staticPages = ["", "/products", "/search", "/cart", "/checkout", "/track", "/how-to-buy", "/shipping", "/exchange-returns", "/payment-help", "/size-guide", "/stores", "/about", "/contact"];
  let categories: { slug: string; updatedAt: Date }[] = [];
  let products: { slug: string; updatedAt: Date }[] = [];
  try {
    const prisma = getPrisma();
    categories = await prisma.category.findMany({ where: { isVisible: true }, select: { slug: true, updatedAt: true } });
    products = await prisma.product.findMany({ where: { status: "PUBLISHED", deletedAt: null }, select: { slug: true, updatedAt: true } });
  } catch {}
  return [
    ...staticPages.map((p) => ({ url: `${base}${p}`, lastModified: new Date() })),
    ...categories.map((c) => ({ url: `${base}/category/${c.slug}`, lastModified: c.updatedAt })),
    ...products.map((p) => ({ url: `${base}/product/${p.slug}`, lastModified: p.updatedAt })),
  ];
}
