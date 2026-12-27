"use client";

import { useMemo, useState } from "react";
import { formatDateTimeKarachi, formatMoney } from "@/lib/format";

type OrderRow = {
  id: string;
  trackingNumber: string;
  customerName: string;
  phone: string;
  email: string | null;
  city: string;
  address: string;
  street: string;
  landmark: string;
  paymentMethod: "NAYAPAY" | "COD";
  paymentStatus: string;
  status: string;
  subtotal: number;
  productDiscount: number;
  couponCode: string | null;
  couponDiscount: number;
  codSurcharge: number;
  total: number;
  createdAt: string;
  items: Array<{ id: string; productName: string; color: string; size: string; quantity: number; lineTotal: number }>;
  latestProof: { id: string; fileKey: string; transactionId: string | null; status: string; rejectReason: string | null } | null;
};

const ORDER_STATUSES = ["PENDING", "CONFIRMED", "SHIPPED", "DELIVERED", "CANCELLED"] as const;

export default function AdminOrdersClient({
  initialOrders,
  initialPaymentFilter = "ALL",
}: {
  initialOrders: OrderRow[];
  initialPaymentFilter?: string;
}) {
  const [orders, setOrders] = useState<OrderRow[]>(initialOrders);
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [paymentFilter, setPaymentFilter] = useState(initialPaymentFilter);
  const [search, setSearch] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [msg, setMsg] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return orders.filter((o) => {
      if (statusFilter !== "ALL" && o.status !== statusFilter) return false;
      if (paymentFilter !== "ALL" && o.paymentStatus !== paymentFilter) return false;
      if (q && !o.trackingNumber.toLowerCase().includes(q) && !o.customerName.toLowerCase().includes(q) && !o.phone.toLowerCase().includes(q) && !o.city.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [orders, statusFilter, paymentFilter, search]);

  async function updateStatus(orderId: string, status: string) {
    setBusyId(orderId);
    setMsg(null);
    const res = await fetch(`/api/admin/orders/${orderId}/status`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    const data = await res.json().catch(() => ({}));
    setBusyId(null);
    if (!res.ok) { setMsg(data?.error?.message || "Failed to update status."); return; }
    setOrders((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, status: data.order.status, paymentStatus: data.order.paymentStatus } : o))
    );
    setMsg(`Order updated to ${status}.`);
  }

  async function verifyPayment(orderId: string) {
    setBusyId(orderId);
    setMsg(null);
    const res = await fetch(`/api/admin/orders/${orderId}/payment/verify`, { method: "POST" });
    const data = await res.json().catch(() => ({}));
    setBusyId(null);
    if (!res.ok) { setMsg(data?.error?.message || "Verification failed."); return; }
    setOrders((prev) =>
      prev.map((o) =>
        o.id === orderId
          ? {
              ...o,
              status: data.order.status,
              paymentStatus: data.order.paymentStatus,
              latestProof: o.latestProof ? { ...o.latestProof, status: "VERIFIED" } : null,
            }
          : o
      )
    );
    setMsg("Payment verified.");
  }

  async function rejectPayment(orderId: string) {
    const reason = window.prompt("Reason for rejecting this payment proof:", "Screenshot did not match transaction amount.") || "";
    if (!reason.trim()) return;
    setBusyId(orderId);
    setMsg(null);
    const res = await fetch(`/api/admin/orders/${orderId}/payment/reject`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ reason }),
    });
    const data = await res.json().catch(() => ({}));
    setBusyId(null);
    if (!res.ok) { setMsg(data?.error?.message || "Rejection failed."); return; }
    setOrders((prev) =>
      prev.map((o) =>
        o.id === orderId
          ? {
              ...o,
              paymentStatus: data.order.paymentStatus,
              latestProof: o.latestProof ? { ...o.latestProof, status: "REJECTED", rejectReason: reason } : null,
            }
          : o
      )
    );
    setMsg("Payment rejected.");
  }

  return (
    <div className="space-y-4">
      <div className="bg-white border border-line p-4 flex flex-wrap gap-2 items-center">
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search tracking, customer, phone, city..."
          className="flex-1 min-w-[220px] max-w-[340px] h-10 border border-line px-3 text-[13px]"
        />
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="h-10 border border-line px-3 text-[13px] bg-white">
          <option value="ALL">All order statuses</option>
          {ORDER_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
        <select value={paymentFilter} onChange={(e) => setPaymentFilter(e.target.value)} className="h-10 border border-line px-3 text-[13px] bg-white">
          <option value="ALL">All payment statuses</option>
          <option value="AWAITING_VERIFICATION">Awaiting verification</option>
          <option value="VERIFIED">Verified</option>
          <option value="REJECTED">Rejected</option>
          <option value="DUE_ON_DELIVERY">Due on delivery</option>
          <option value="PAID">Paid</option>
        </select>
      </div>

      {msg && <p role="status" className="text-[13px] border border-line bg-white p-3">{msg}</p>}

      {filtered.length === 0 ? (
        <div className="bg-white border border-line p-10 text-center text-[13px] text-muted">No orders match your filter.</div>
      ) : (
        <div className="space-y-3">
          {filtered.map((o) => (
            <article key={o.id} className="bg-white border border-line p-5 space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-line pb-3">
                <div>
                  <p className="font-bold text-[15px]">{o.trackingNumber}</p>
                  <p className="text-[12px] text-muted">{formatDateTimeKarachi(o.createdAt)}</p>
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  <div className="text-right">
                    <p className="text-[15px] font-bold">{formatMoney(o.total)}</p>
                    <p className="text-[11px] text-muted">{o.paymentMethod} · {o.paymentStatus.replaceAll("_", " ")}</p>
                  </div>
                  <select
                    disabled={busyId === o.id}
                    value={o.status}
                    onChange={(e) => updateStatus(o.id, e.target.value)}
                    className="h-10 border border-ink px-3 text-[12px] font-semibold uppercase bg-white"
                    aria-label={`Order status for ${o.trackingNumber}`}
                  >
                    {ORDER_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-[13px]">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-muted mb-1">Customer & Delivery</p>
                  <p className="font-medium">{o.customerName} · {o.phone}</p>
                  <p className="text-muted">{o.address}, {o.street}, {o.city}</p>
                  {o.landmark && <p className="text-muted text-[12px]">Landmark: {o.landmark}</p>}
                  {o.email && <p className="text-muted text-[12px]">{o.email}</p>}
                </div>

                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-muted mb-1">Items</p>
                  <ul className="space-y-1">
                    {o.items.map((it) => (
                      <li key={it.id} className="flex justify-between gap-2">
                        <span className="text-muted">{it.productName} ({[it.color, it.size].filter(Boolean).join(" / ")}) × {it.quantity}</span>
                        <span className="font-medium shrink-0">{formatMoney(it.lineTotal)}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {o.latestProof && (
                <div className="border-t border-line pt-3 flex flex-wrap items-center justify-between gap-3 text-[13px]">
                  <div className="flex items-center gap-3">
                    <a href={o.latestProof.fileKey} target="_blank" rel="noreferrer" className="underline font-medium">View payment screenshot</a>
                    {o.latestProof.transactionId && <span className="text-muted text-[12px]">Tx: {o.latestProof.transactionId}</span>}
                    <span className="text-[11px] uppercase px-2 py-0.5 border border-line">{o.latestProof.status.replaceAll("_", " ")}</span>
                  </div>
                  {o.paymentStatus === "AWAITING_VERIFICATION" && (
                    <div className="flex gap-2">
                      <button type="button" disabled={busyId === o.id} onClick={() => verifyPayment(o.id)} className="h-9 px-3 bg-ink text-white text-[11px] font-semibold uppercase tracking-[0.06em]">Verify payment</button>
                      <button type="button" disabled={busyId === o.id} onClick={() => rejectPayment(o.id)} className="h-9 px-3 border border-sale text-sale text-[11px] font-semibold uppercase tracking-[0.06em]">Reject</button>
                    </div>
                  )}
                </div>
              )}
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
