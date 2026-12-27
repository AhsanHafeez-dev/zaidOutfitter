import { requireAdmin } from "@/lib/auth";
import { getPrisma } from "@/lib/db";
import { AdminShell } from "@/components/AdminShell";
import AdminCategoriesClient from "./AdminCategoriesClient";

export const dynamic = "force-dynamic";

export default async function AdminCategoriesPage() {
  const admin = await requireAdmin();
  const categories = await getPrisma().category.findMany({
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    include: { _count: { select: { products: { where: { deletedAt: null } } } } },
  });

  return (
    <AdminShell
      adminEmail={admin.email}
      title="Categories"
      description="Create, reorder, hide/show, or delete categories."
    >
      <AdminCategoriesClient
        initialCategories={categories.map((c) => ({
          id: c.id,
          name: c.name,
          slug: c.slug,
          description: c.description,
          imageUrl: c.imageUrl,
          sortOrder: c.sortOrder,
          isVisible: c.isVisible,
          activeProducts: c._count.products,
        }))}
      />
    </AdminShell>
  );
}
