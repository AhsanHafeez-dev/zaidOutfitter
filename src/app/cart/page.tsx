"use client";
export const dynamic = "force-dynamic";
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { formatMoney } from "@/lib/format";
import { useShopStore, cartSubtotal } from "@/store/shop";
import type { CartItem } from "@/lib/types";

type Quote = {
  lines: Array<CartItem & { lineTotal: number; unitFinal: number; unitOriginal: number; unitDiscount: number; stock: number; isActive: boolean; available: boolean; message?: string }>;
  subtotal: number; productDiscount: number; couponDiscount: number; codSurcharge: number; total: number;
  couponError?: string; changes: string[]; coupon?: { code: string } | null;
};

export default function CartPage() {
  const cart = useShopStore((s) => s.cart);
  const setQuantity = useShopStore((s) => s.setQuantity);
  const removeItem = useShopStore((s) => s.removeItem);
  const [coupon, setCoupon] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState("");
  const [quote, setQuote] = useState<Quote | null>(null);
  const [loading, setLoading] = useState(false);

  const payload = useMemo(() => ({
    items: cart.map((l) => ({ productId: l.productId, variantId: l.variantId, quantity: l.quantity })),
    couponCode: appliedCoupon,
    city: "",
    paymentMethod: "COD" as const,
  }), [cart, appliedCoupon]);

  useEffect(() => {
    let ignore = false;
    async function run() {
      setLoading(true);
      try {
        const res = await fetch("/api/cart/quote", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
        const data = await res.json();
        if (!ignore) setQuote(data);
      } finally { if (!ignore) setLoading(false); }
    }
    run();
    return () => { ignore = true; };
  }, [payload]);

  const displaySubtotal = quote?.subtotal ?? cartSubtotal(cart);

  return (
    <main className="container-page py-8">
      <h1 className="heading-hero">Cart</h1>
      {cart.length === 0 ? (
        <div className="mt-8 py-16 text-center border border-line">
          <p className="heading-section">Your cart is empty</p>
          <Link href="/products" className="btn-primary mt-6">Shop products</Link>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 lg:grid-cols-[1fr_360px] gap-8 items-start">
          <div>
            <div className="divide-y divide-line border-y border-line">
              {cart.map((line) => {
                const ql = quote?.lines.find((l) => l.variantId === line.variantId && l.productId === line.productId);
                return (
                  <div key={line.key} className="py-5 flex gap-4">
                    <Link href={`/product/${line.slug}`} className="w-24 sm:w-28 shrink-0 aspect-[3/4] bg-surface border border-line"><img src={line.imageUrl || "/images/brand/pic.jpeg"} alt={line.name} className="w-full h-full object-cover" /></Link>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <Link href={`/product/${line.slug}`} className="text-[14px] font-semibold uppercase hover:underline">{line.name}</Link>
                          <p className="text-[12px] text-muted mt-1">{[line.color, line.size && `Size ${line.size}`].filter(Boolean).join("  ") || "Standard"}</p>
                        </div>
                        <button type="button" className="text-[11px] uppercase underline text-muted min-h-8" onClick={() => removeItem(line.key)}>Remove</button>
                      </div>
                      <div className="mt-3 flex flex-wrap items-center gap-4 justify-between">
                        <div className="inline-flex border border-line">
                          <button type="button" className="h-9 w-9 grid place-items-center" aria-label="Decrease quantity" onClick={() => setQuantity(line.key, line.quantity - 1)}>-</button>
                          <span className="w-10 text-center text-[13px] leading-9">{line.quantity}</span>
                          <button type="button" className="h-9 w-9 grid place-items-center" aria-label="Increase quantity" onClick={() => setQuantity(line.key, line.quantity + 1)}>+</button>
                        </div>
                        <div className="text-right">
                          <p className="text-[14px] font-semibold">{formatMoney((ql?.unitFinal ?? line.unitPrice) * line.quantity)}</p>
                          {ql && ql.unitDiscount > 0 && <p className="text-[12px] text-muted line-through">{formatMoney(ql.unitOriginal * line.quantity)}</p>}
                        </div>
                      </div>
                      {ql?.message && <p className="mt-2 text-[12px] text-sale">{ql.message}</p>}
                    </div>
                  </div>
                );
              })}
            </div>
            {quote?.changes?.length ? <div className="mt-4 border border-sale/30 bg-[#FFF8F8] p-3 text-[13px] text-sale">{quote.changes.map((c, i) => <p key={i}>{c}</p>)}</div> : null}
          </div>

          <aside className="border border-line p-5 bg-white">
            <h2 className="text-[13px] font-bold uppercase tracking-[0.06em]">Order summary</h2>
            <div className="mt-4 space-y-2 text-[13px]">
              <div className="flex justify-between"><span className="text-muted">Subtotal</span><span>{formatMoney(displaySubtotal)}</span></div>
              <div className="flex justify-between"><span className="text-muted">Product discount</span><span>-{formatMoney(quote?.productDiscount ?? 0)}</span></div>
              <div className="flex justify-between"><span className="text-muted">Coupon</span><span>-{formatMoney(quote?.couponDiscount ?? 0)}</span></div>
              <div className="flex justify-between border-t border-line pt-2 font-semibold"><span>Total before delivery</span><span>{formatMoney(Math.max(0, displaySubtotal - (quote?.productDiscount ?? 0) - (quote?.couponDiscount ?? 0)))}</span></div>
            </div>

            <div className="mt-5">
              <label htmlFor="coupon" className="text-[11px] font-semibold uppercase tracking-[0.08em] block mb-2">Coupon code</label>
              <div className="flex gap-2">
                <input id="coupon" value={coupon} onChange={(e) => setCoupon(e.target.value.toUpperCase())} placeholder="SOLEDROP-XXXXXX" className="flex-1 h-11 border border-line px-3 text-[13px]" />
                <button type="button" className="h-11 px-4 border border-ink text-[12px] font-semibold uppercase tracking-[0.06em]" onClick={() => setAppliedCoupon(coupon.trim().toUpperCase())}>Apply</button>
              </div>
              {appliedCoupon && !quote?.couponError && quote?.couponDiscount ? <p className="mt-2 text-[12px] text-green-700">Coupon {appliedCoupon} applied.</p> : null}
              {quote?.couponError && appliedCoupon ? <p className="mt-2 text-[12px] text-sale" role="alert">{quote.couponError}</p> : null}
              {appliedCoupon && <button type="button" className="mt-2 text-[11px] underline text-muted" onClick={() => { setAppliedCoupon(""); setCoupon(""); }}>Remove coupon</button>}
            </div>

            <p className="mt-4 text-[12px] text-muted">Delivery surcharge (if any) is calculated at checkout based on city and payment method.</p>
            <Link href={appliedCoupon ? `/checkout?coupon=${encodeURIComponent(appliedCoupon)}` : "/checkout"} className={`btn-primary w-full mt-5 ${quote && quote.lines.some(l => !l.available) ? "pointer-events-none opacity-50" : ""}`}>Checkout</Link>
            {loading && <p className="mt-2 text-[12px] text-muted">Updating totals</p>}
          </aside>
        </div>
      )}
    </main>
  );
}

