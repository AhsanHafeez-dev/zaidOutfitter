import { requireAdmin } from "@/lib/auth";
import { getAdminCategories, getAdminProducts } from "@/lib/store";
import { AdminShell } from "@/components/AdminShell";
import AdminProductsClient from "./AdminProductsClient";

export const dynamic = "force-dynamic";

export default async function AdminProductsPage() {
  const admin = await requireAdmin();
  const [products, categories] = await Promise.all([getAdminProducts(), getAdminCategories()]);

  const serializedProducts = products.map((p) => ({
    id: p.id,
    name: p.name,
    slug: p.slug,
    categoryId: p.categoryId,
    categoryName: p.category.name,
    description: p.description,
    basePrice: p.basePrice,
    costPrice: p.costPrice,
    discountType: p.discountType,
    discountValue: p.discountValue,
    status: p.status,
    mainImage: p.images.find((i) => i.isMain)?.url || p.images[0]?.url || "/images/brand/pic.jpeg",
    images: p.images.map((i) => ({ url: i.url, isMain: i.isMain })),
    variants: p.variants.map((v) => ({
      id: v.id,
      color: v.color,
      size: v.size,
      price: v.price,
      costPrice: v.costPrice,
      imageUrl: v.imageUrl,
      stock: v.stock,
      sku: v.sku,
      isActive: v.isActive,
    })),
    couponsCount: p._count.coupons,
    createdAt: p.createdAt.toISOString(),
  }));

  const serializedCategories = categories.map((c) => ({ id: c.id, name: c.name, slug: c.slug }));

  return (
    <AdminShell
      adminEmail={admin.email}
      title="Products"
      description="Create, edit, publish/unpublish, and delete products (including bulk delete)."
    >
      <AdminProductsClient initialProducts={serializedProducts} categories={serializedCategories} />
    </AdminShell>
  );
}
