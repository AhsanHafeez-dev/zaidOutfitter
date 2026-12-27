import { requireAdmin } from "@/lib/auth";
import { getPrisma } from "@/lib/db";
import { AdminShell } from "@/components/AdminShell";
import AdminOrdersClient from "./AdminOrdersClient";

export const dynamic = "force-dynamic";

export default async function AdminOrdersPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const admin = await requireAdmin();
  const sp = await searchParams;
  const initialPaymentFilter = typeof sp.paymentStatus === "string" ? sp.paymentStatus : "ALL";

  const orders = await getPrisma().order.findMany({
    include: {
      items: true,
      paymentProofs: { orderBy: { uploadedAt: "desc" } },
    },
    orderBy: { createdAt: "desc" },
    take: 200,
  });

  const serialized = orders.map((o) => ({
    id: o.id,
    trackingNumber: o.trackingNumber,
    customerName: o.customerName,
    phone: o.phone,
    email: o.email,
    city: o.city,
    address: o.address,
    street: o.street,
    landmark: o.landmark,
    paymentMethod: o.paymentMethod,
    paymentStatus: o.paymentStatus,
    status: o.status,
    subtotal: o.subtotal,
    productDiscount: o.productDiscount,
    couponCode: o.couponCode,
    couponDiscount: o.couponDiscount,
    codSurcharge: o.codSurcharge,
    total: o.total,
    createdAt: o.createdAt.toISOString(),
    items: o.items.map((it) => ({
      id: it.id,
      productName: it.productName,
      color: it.color,
      size: it.size,
      quantity: it.quantity,
      lineTotal: it.lineTotal,
    })),
    latestProof: o.paymentProofs[0]
      ? {
          id: o.paymentProofs[0].id,
          fileKey: o.paymentProofs[0].fileKey,
          transactionId: o.paymentProofs[0].transactionId,
          status: o.paymentProofs[0].status,
          rejectReason: o.paymentProofs[0].rejectReason,
        }
      : null,
  }));

  return (
    <AdminShell
      adminEmail={admin.email}
      title="Orders"
      description="Review orders, verify or reject NayaPay proofs, and update fulfillment statuses."
    >
      <AdminOrdersClient initialOrders={serialized} initialPaymentFilter={initialPaymentFilter} />
    </AdminShell>
  );
}
