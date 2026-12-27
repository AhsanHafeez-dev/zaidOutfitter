import { requireAdmin } from "@/lib/auth";
import { getPrisma } from "@/lib/db";
import { AdminShell } from "@/components/AdminShell";
import AdminCouponsClient from "./AdminCouponsClient";

export const dynamic = "force-dynamic";

export default async function AdminCouponsPage() {
  const admin = await requireAdmin();
  const [coupons, products] = await Promise.all([
    getPrisma().coupon.findMany({
      include: { product: { select: { id: true, name: true } } },
      orderBy: { createdAt: "desc" },
    }),
    getPrisma().product.findMany({
      where: { deletedAt: null },
      select: { id: true, name: true },
      orderBy: { name: "asc" },
    }),
  ]);

  return (
    <AdminShell
      adminEmail={admin.email}
      title="Coupons"
      description="Create, toggle, and delete product-scoped discount coupons."
    >
      <AdminCouponsClient
        initialCoupons={coupons.map((c) => ({
          id: c.id,
          code: c.code,
          type: c.type,
          value: c.value,
          usageLimit: c.usageLimit,
          usedCount: c.usedCount,
          isActive: c.isActive,
          productId: c.productId,
          productName: c.product.name,
        }))}
        products={products}
      />
    </AdminShell>
  );
}
