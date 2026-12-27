import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { getPrisma } from "@/lib/db";
import { formatDateTimeKarachi, formatMoney } from "@/lib/format";
import { AdminShell } from "@/components/AdminShell";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const admin = await requireAdmin();
  const prisma = getPrisma();

  const [orders, productCount, draftCount, categoryCount, pendingProofs, lowStockCount] = await Promise.all([
    prisma.order.findMany({
      include: { items: true },
      orderBy: { createdAt: "desc" },
    }),
    prisma.product.count({ where: { deletedAt: null } }),
    prisma.product.count({ where: { deletedAt: null, status: "DRAFT" } }),
    prisma.category.count(),
    prisma.order.count({ where: { paymentStatus: "AWAITING_VERIFICATION" } }),
    prisma.variant.count({ where: { isActive: true, stock: { lte: 3 }, product: { deletedAt: null } } }),
  ]);

  const activeOrders = orders.filter((o) => o.status !== "CANCELLED");
  const totalRevenue = activeOrders.reduce((s, o) => s + o.total, 0);
  const totalCost = activeOrders.reduce((s, o) => s + o.items.reduce((is, it) => is + it.unitCost * it.quantity, 0), 0);
  const estProfit = totalRevenue - totalCost;

  // Per-category breakdown (orders with multiple categories count item value under each category).
  const byCategory = new Map<string, { name: string; orderIds: Set<string>; units: number; revenue: number }>();
  for (const o of activeOrders) {
    for (const item of o.items) {
      const key = item.categoryName || "Uncategorized";
      let entry = byCategory.get(key);
      if (!entry) {
        entry = { name: key, orderIds: new Set(), units: 0, revenue: 0 };
        byCategory.set(key, entry);
      }
      entry.orderIds.add(o.id);
      entry.units += item.quantity;
      entry.revenue += item.lineTotal;
    }
  }
  const categoryStats = [...byCategory.values()].sort((a, b) => b.revenue - a.revenue);
  const recentOrders = orders.slice(0, 8);

  return (
    <AdminShell
      adminEmail={admin.email}
      title="Dashboard"
      description="Overview of sales, inventory, and pending actions."
      action={
        <div className="flex flex-wrap gap-2">
          <Link href="/admin/products" className="btn-primary">Manage products</Link>
          <Link href="/admin/orders" className="btn-secondary">View orders</Link>
        </div>
      }
    >
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 mb-8">
        <KpiCard label="Total Revenue" value={formatMoney(totalRevenue)} note={`${activeOrders.length} active order${activeOrders.length === 1 ? "" : "s"}`} />
        <KpiCard label="Estimated Profit" value={formatMoney(estProfit)} note={`Cost: ${formatMoney(totalCost)}`} />
        <KpiCard label="Products" value={String(productCount)} note={`${draftCount} draft · ${categoryCount} categories`} href="/admin/products" />
        <KpiCard label="Total Orders" value={String(orders.length)} note={`${orders.filter((o) => o.status === "PENDING").length} pending`} href="/admin/orders" />
        <KpiCard label="Awaiting Verification" value={String(pendingProofs)} note="NayaPay proofs to review" href="/admin/orders?paymentStatus=AWAITING_VERIFICATION" highlight={pendingProofs > 0} />
        <KpiCard label="Low / Out of Stock" value={String(lowStockCount)} note="Variants with ≤ 3 left" href="/admin/products" highlight={lowStockCount > 0} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_360px] gap-6 items-start">
        <section className="bg-white border border-line">
          <div className="p-4 border-b border-line flex items-center justify-between">
            <h2 className="text-[13px] font-bold uppercase tracking-[0.06em]">Recent Orders</h2>
            <Link href="/admin/orders" className="text-[11px] font-semibold uppercase tracking-[0.06em] underline">All orders</Link>
          </div>
          {recentOrders.length === 0 ? (
            <p className="p-6 text-[13px] text-muted">No orders yet.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-[13px]">
                <thead className="bg-surface text-[11px] uppercase tracking-[0.06em] text-muted">
                  <tr>
                    <th className="p-3 font-semibold">Tracking</th>
                    <th className="p-3 font-semibold">Customer</th>
                    <th className="p-3 font-semibold">Payment</th>
                    <th className="p-3 font-semibold">Status</th>
                    <th className="p-3 font-semibold text-right">Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {recentOrders.map((o) => (
                    <tr key={o.id} className="hover:bg-surface/40">
                      <td className="p-3 font-medium">
                        <Link href="/admin/orders" className="hover:underline">{o.trackingNumber}</Link>
                        <div className="text-[11px] text-muted">{formatDateTimeKarachi(o.createdAt)}</div>
                      </td>
                      <td className="p-3">
                        {o.customerName}
                        <div className="text-[11px] text-muted">{o.city}</div>
                      </td>
                      <td className="p-3 text-[12px]">
                        <div>{o.paymentMethod}</div>
                        <div className="text-[11px] text-muted">{o.paymentStatus.replaceAll("_", " ")}</div>
                      </td>
                      <td className="p-3">
                        <span className="inline-block border border-line px-2 py-0.5 text-[10px] font-bold uppercase tracking-[0.06em]">{o.status}</span>
                      </td>
                      <td className="p-3 text-right font-semibold">{formatMoney(o.total)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <section className="bg-white border border-line">
          <div className="p-4 border-b border-line">
            <h2 className="text-[13px] font-bold uppercase tracking-[0.06em]">Sales by Category</h2>
            <p className="mt-1 text-[11px] text-muted">Multi-category orders count item value under each category.</p>
          </div>
          {categoryStats.length === 0 ? (
            <p className="p-6 text-[13px] text-muted">No sales data yet.</p>
          ) : (
            <div className="divide-y divide-line">
              {categoryStats.map((c) => (
                <div key={c.name} className="p-4 flex items-center justify-between text-[13px]">
                  <div>
                    <p className="font-medium">{c.name}</p>
                    <p className="text-[11px] text-muted">{c.orderIds.size} order{c.orderIds.size === 1 ? "" : "s"} · {c.units} unit{c.units === 1 ? "" : "s"}</p>
                  </div>
                  <p className="font-semibold">{formatMoney(c.revenue)}</p>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </AdminShell>
  );
}

function KpiCard({ label, value, note, href, highlight }: { label: string; value: string; note: string; href?: string; highlight?: boolean }) {
  const inner = (
    <div className={`bg-white border p-5 h-full transition-colors ${highlight ? "border-sale/50 bg-[#FFFBFB]" : "border-line"} ${href ? "hover:border-ink" : ""}`}>
      <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-muted">{label}</p>
      <p className="mt-2 text-[24px] font-bold leading-tight">{value}</p>
      <p className="mt-1 text-[12px] text-muted">{note}</p>
    </div>
  );
  return href ? <Link href={href}>{inner}</Link> : inner;
}
