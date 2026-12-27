"use client";
export const dynamic = "force-dynamic";
import { useState } from "react";
import Link from "next/link";
import { formatMoney, formatDateTimeKarachi } from "@/lib/format";

export default function TrackPage() {
  const [trackingNumber, setTrackingNumber] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [order, setOrder] = useState<any>(null);

  async function lookup(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true); setError(null); setOrder(null);
    try {
      const res = await fetch(`/api/track/${encodeURIComponent(trackingNumber.trim())}`);
      const data = await res.json();
      if (!res.ok) { setError(data?.error?.message || "Order not found"); return; }
      setOrder(data.order);
    } catch { setError("Could not load order. Please try again."); }
    finally { setLoading(false); }
  }

  return (
    <main className="container-page py-8 max-w-[900px]">
      <h1 className="heading-hero">Track your order</h1>
      <p className="mt-2 text-[13px] text-muted">Enter your tracking number (example: APX-XXXX-XXXX).</p>
      <form onSubmit={lookup} className="mt-6 flex gap-2">
        <label className="sr-only" htmlFor="tracking">Tracking number</label>
        <input id="tracking" value={trackingNumber} onChange={(e) => setTrackingNumber(e.target.value.toUpperCase())} required className="flex-1 h-12 border border-line px-3 text-[14px]" placeholder="APX-XXXX-XXXX" />
        <button className="h-12 px-5 bg-ink text-white text-[12px] font-semibold uppercase tracking-[0.08em] border border-ink disabled:opacity-60" disabled={loading}>{loading ? "Checking..." : "Track"}</button>
      </form>
      {error && <p role="alert" className="mt-4 text-[13px] text-sale">{error}</p>}

      {order && (
        <div className="mt-8 space-y-6">
          <div className="border border-line p-5">
            <div className="flex flex-wrap gap-4 justify-between">
              <div>
                <p className="text-[11px] uppercase tracking-[0.08em] text-muted">Tracking number</p>
                <p className="text-[16px] font-semibold mt-1">{order.trackingNumber}</p>
              </div>
              <div>
                <p className="text-[11px] uppercase tracking-[0.08em] text-muted">Status</p>
                <p className="text-[16px] font-semibold mt-1">{order.status}</p>
              </div>
              <div>
                <p className="text-[11px] uppercase tracking-[0.08em] text-muted">Payment</p>
                <p className="text-[16px] font-semibold mt-1">{order.paymentStatus.replaceAll("_", " ")}</p>
              </div>
            </div>
            {order.paymentStatus === "REJECTED" && (
              <div className="mt-4 border border-sale/30 bg-[#FFF8F8] p-4 text-[13px]">
                <p className="font-semibold text-sale">Payment proof was rejected.</p>
                {order.latestProofRejectReason && <p className="mt-1 text-muted">Reason: {order.latestProofRejectReason}</p>}
                <p className="mt-2">Please upload a new payment screenshot with the mobile number used on the order.</p>
                <Link href={`/order/${order.trackingNumber}/receipt`} className="underline mt-2 inline-block">Go to receipt / upload proof</Link>
              </div>
            )}
          </div>

          <div className="border border-line p-5">
            <h2 className="text-[13px] font-bold uppercase tracking-[0.06em]">Timeline</h2>
            <ul className="mt-4 space-y-3">
              {order.timeline.map((t: any, i: number) => (
                <li key={i} className="flex gap-3 text-[13px]">
                  <span className="mt-1 h-2 w-2 rounded-full bg-ink shrink-0" />
                  <div>
                    <p className="font-medium">{t.status}{t.note ? `  ${t.note}` : ""}</p>
                    <p className="text-[12px] text-muted">{formatDateTimeKarachi(t.createdAt)}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          <div className="border border-line p-5">
            <h2 className="text-[13px] font-bold uppercase tracking-[0.06em]">Items</h2>
            <div className="mt-4 divide-y divide-line">
              {order.items.map((it: any, i: number) => (
                <div key={i} className="py-3 flex items-center justify-between gap-4 text-[13px]">
                  <div className="flex items-center gap-3">
                    <img src={it.imageUrl || "/images/brand/pic.jpeg"} alt="" className="w-12 h-14 object-cover border border-line bg-surface" />
                    <div>
                      <p className="font-medium">{it.productName}</p>
                      <p className="text-[12px] text-muted">{[it.color, it.size && `Size ${it.size}`].filter(Boolean).join("  ")} x {it.quantity}</p>
                    </div>
                  </div>
                  <p className="font-semibold">{formatMoney(it.lineTotal)}</p>
                </div>
              ))}
            </div>
            <div className="mt-4 border-t border-line pt-4 space-y-1 text-[13px]">
              <div className="flex justify-between"><span className="text-muted">Subtotal</span><span>{formatMoney(order.subtotal)}</span></div>
              <div className="flex justify-between"><span className="text-muted">Discounts</span><span>-{formatMoney(order.productDiscount + order.couponDiscount)}</span></div>
              <div className="flex justify-between"><span className="text-muted">COD surcharge</span><span>{formatMoney(order.codSurcharge)}</span></div>
              <div className="flex justify-between font-semibold text-[15px] pt-1"><span>Total</span><span>{formatMoney(order.total)}</span></div>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}

