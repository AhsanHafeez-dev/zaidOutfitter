"use client";
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { PAKISTAN_CITIES } from "@/lib/validation";
import { formatMoney } from "@/lib/format";
import { useShopStore } from "@/store/shop";
import type { CartItem } from "@/lib/types";

type Quote = { subtotal: number; productDiscount: number; couponDiscount: number; codSurcharge: number; total: number; couponError?: string; lines: Array<{ variantId: string; available: boolean; message?: string; lineTotal: number }> };

export default function CheckoutClient({ settings }: { settings: { nayapayNumber: string; accountTitle: string; codSurcharge: number; homeCity: string } }) {
  const router = useRouter();
  const sp = useSearchParams();
  const buyNowMode = sp.get("mode") === "buynow";
  const cart = useShopStore((s) => s.cart);
  const clearCart = useShopStore((s) => s.clearCart);
  const [buyNowItems, setBuyNowItems] = useState<CartItem[]>([]);
  useEffect(() => { if (buyNowMode) { try { setBuyNowItems(JSON.parse(sessionStorage.getItem("apex_buynow") || "[]")); } catch {} } }, [buyNowMode]);
  const items = buyNowMode ? buyNowItems : cart;

  const [form, setForm] = useState({ fullName: "", phone: "", email: "", city: "Karachi", otherCity: "", address: "", street: "", landmark: "", transactionId: "", couponCode: sp.get("coupon") || "" });
  const [paymentMethod, setPaymentMethod] = useState<"NAYAPAY" | "COD">("COD");
  const [proof, setProof] = useState<File | null>(null);
  const [quote, setQuote] = useState<Quote | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const cityValue = form.city === "Other" ? form.otherCity : form.city;
  const quotePayload = useMemo(() => ({ items: items.map((i) => ({ productId: i.productId, variantId: i.variantId, quantity: i.quantity })), couponCode: form.couponCode, city: cityValue, paymentMethod }), [items, form.couponCode, cityValue, paymentMethod]);

  useEffect(() => {
    let ignore = false;
    fetch("/api/cart/quote", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(quotePayload) })
      .then((r) => r.json()).then((d) => { if (!ignore) setQuote(d); }).catch(() => {});
    return () => { ignore = true; };
  }, [quotePayload]);

  function set<K extends keyof typeof form>(k: K, v: string) {
    setForm((f) => ({ ...f, [k]: v }));
    const errKey = k === "otherCity" ? "city" : k;
    setErrors((prev) => {
      if (!prev[errKey]) return prev;
      const next = { ...prev };
      delete next[errKey];
      return next;
    });
  }

  function focusField(fieldKey: string) {
    const idMap: Record<string, string> = {
      fullName: "checkout-full-name",
      phone: "checkout-phone",
      email: "checkout-email",
      city: form.city === "Other" ? "checkout-other-city" : "checkout-city",
      address: "checkout-address",
      street: "checkout-street",
      paymentProof: "proof",
    };
    const el = document.getElementById(idMap[fieldKey] || fieldKey);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "center" });
      el.focus({ preventScroll: true });
    }
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (submitting) return;
    setFormError(null);
    setErrors({});

    const nextErrors: Record<string, string> = {};
    if (!form.fullName.trim() || form.fullName.trim().length < 2) {
      nextErrors.fullName = "Full name is required (2-80 characters).";
    }
    if (!/^((\+92|0092|0)?3[0-9]{9})$/.test(form.phone.replace(/[\s-]/g, ""))) {
      nextErrors.phone = "Enter a valid Pakistani mobile number (03XX-XXXXXXX).";
    }
    if (form.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      nextErrors.email = "Enter a valid email address.";
    }
    if (!cityValue.trim() || cityValue.trim().length < 2) {
      nextErrors.city = "City is required.";
    }
    if (!form.address.trim()) {
      nextErrors.address = "Home address is required.";
    }
    if (!form.street.trim()) {
      nextErrors.street = "Street is required.";
    }
    if (paymentMethod === "NAYAPAY" && !proof) {
      nextErrors.paymentProof = "Upload your NayaPay payment screenshot.";
    }

    const firstErrorKey = Object.keys(nextErrors)[0];
    if (firstErrorKey) {
      setErrors(nextErrors);
      setFormError(`Please fix the highlighted field(s): ${Object.values(nextErrors)[0]}`);
      focusField(firstErrorKey);
      return;
    }

    if (items.length === 0) return setFormError("Your cart is empty.");
    if (quote?.lines?.some((l) => !l.available)) {
      return setFormError("Some items are unavailable. Please update your cart.");
    }

    setSubmitting(true);
    try {
      const fd = new FormData();
      fd.set("fullName", form.fullName.trim());
      fd.set("phone", form.phone.trim());
      fd.set("email", form.email.trim());
      fd.set("city", cityValue.trim());
      fd.set("address", form.address.trim());
      fd.set("street", form.street.trim());
      fd.set("landmark", form.landmark.trim());
      fd.set("paymentMethod", paymentMethod);
      fd.set("couponCode", form.couponCode.trim());
      fd.set("transactionId", form.transactionId.trim());
      fd.set("items", JSON.stringify(items.map((i) => ({ productId: i.productId, variantId: i.variantId, quantity: i.quantity }))));
      if (proof) fd.set("paymentProof", proof);
      const res = await fetch("/api/orders", { method: "POST", body: fd });
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        const msg = data?.error?.message || `Could not place order (HTTP ${res.status}).`;
        const fields = data?.error?.fields || {};
        setErrors(fields);
        setFormError(msg);
        const serverFirstKey = Object.keys(fields)[0];
        if (serverFirstKey) focusField(serverFirstKey);
        return;
      }
      if (!buyNowMode) clearCart();
      try { sessionStorage.removeItem("apex_buynow"); } catch {}
      router.push(data?.receiptUrl || `/order/${data?.trackingNumber}/receipt`);
    } catch {
      setFormError("Could not place order. Please check your connection and try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="container-page py-8">
      <h1 className="heading-hero">Checkout</h1>
      {items.length === 0 ? (
        <div className="mt-8 py-16 text-center border border-line"><p className="heading-section">No items to checkout</p><Link href="/products" className="btn-primary mt-6">Shop products</Link></div>
      ) : (
        <form onSubmit={submit} noValidate className="mt-8 grid grid-cols-1 lg:grid-cols-[1fr_380px] gap-8 items-start">
          <div className="space-y-6">
            <section className="border border-line p-5">
              <h2 className="text-[13px] font-bold uppercase tracking-[0.06em]">Delivery details</h2>
              <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Field id="checkout-full-name" label="Full name *" value={form.fullName} onChange={(v) => set("fullName", v)} error={errors.fullName} autoComplete="name" />
                <Field id="checkout-phone" label="Mobile number *" value={form.phone} onChange={(v) => set("phone", v)} error={errors.phone} placeholder="03XX-XXXXXXX" autoComplete="tel" />
                <Field id="checkout-email" label="Email (optional)" value={form.email} onChange={(v) => set("email", v)} error={errors.email} type="email" autoComplete="email" />
                <div>
                  <label className="text-[11px] font-semibold uppercase tracking-[0.08em] block mb-2" htmlFor="checkout-city">City *</label>
                  <select id="checkout-city" value={form.city} onChange={(e) => set("city", e.target.value)} className={`w-full h-11 border px-3 text-[13px] bg-white ${errors.city ? "border-sale" : "border-line"}`}>
                    {PAKISTAN_CITIES.map((c) => <option key={c} value={c}>{c}</option>)}
                    <option value="Other">Other</option>
                  </select>
                  {form.city === "Other" && <input id="checkout-other-city" value={form.otherCity} onChange={(e) => set("otherCity", e.target.value)} placeholder="Enter city" className={`mt-2 w-full h-11 border px-3 text-[13px] ${errors.city ? "border-sale" : "border-line"}`} />}
                  {errors.city && <p className="mt-1 text-[12px] text-sale">{errors.city}</p>}
                </div>
                <Field id="checkout-address" label="Home address *" value={form.address} onChange={(v) => set("address", v)} error={errors.address} placeholder="House / flat number and area" className="sm:col-span-2" autoComplete="street-address" />
                <Field id="checkout-street" label="Street *" value={form.street} onChange={(v) => set("street", v)} error={errors.street} />
                <Field id="checkout-landmark" label="Specific landmark (optional)" value={form.landmark} onChange={(v) => set("landmark", v)} />
              </div>
            </section>

            <section className="border border-line p-5">
              <h2 className="text-[13px] font-bold uppercase tracking-[0.06em]">Payment method</h2>
              <div className="mt-4 space-y-3">
                <label className={`flex gap-3 items-start border p-4 cursor-pointer ${paymentMethod === "NAYAPAY" ? "border-ink" : "border-line"}`}>
                  <input type="radio" name="paymentMethod" checked={paymentMethod === "NAYAPAY"} onChange={() => { setPaymentMethod("NAYAPAY"); setFormError(null); }} className="mt-1" />
                  <div>
                    <p className="text-[13px] font-semibold">NayaPay transfer</p>
                    <p className="text-[12px] text-muted mt-1">Transfer the exact amount, then upload your payment screenshot.</p>
                  </div>
                </label>
                <label className={`flex gap-3 items-start border p-4 cursor-pointer ${paymentMethod === "COD" ? "border-ink" : "border-line"}`}>
                  <input type="radio" name="paymentMethod" checked={paymentMethod === "COD"} onChange={() => { setPaymentMethod("COD"); setFormError(null); setErrors((prev) => { const next = { ...prev }; delete next.paymentProof; return next; }); }} className="mt-1" />
                  <div>
                    <p className="text-[13px] font-semibold">Cash on Delivery</p>
                    <p className="text-[12px] text-muted mt-1">Pay when your order arrives. {cityValue.toLowerCase() === "karachi" ? "No COD surcharge in Karachi." : `PKR ${settings.codSurcharge.toLocaleString("en-PK")} COD surcharge applies outside ${settings.homeCity}.`}</p>
                  </div>
                </label>
              </div>

              {paymentMethod === "NAYAPAY" && (
                <div className="mt-4 border border-line bg-surface p-4 space-y-3">
                  <p className="text-[13px] font-semibold">NayaPay account</p>
                  <div className="flex items-center justify-between gap-3">
                    <p className="text-[14px]">{settings.nayapayNumber} <span className="text-muted text-[12px]">({settings.accountTitle})</span></p>
                    <button type="button" className="min-h-9 px-3 border border-line text-[11px] uppercase tracking-[0.06em]" onClick={() => navigator.clipboard?.writeText(settings.nayapayNumber)}>Copy</button>
                  </div>
                  <p className="text-[13px]">Exact amount: <strong>{formatMoney(quote?.total ?? 0)}</strong></p>
                  <div>
                    <label className="text-[11px] font-semibold uppercase tracking-[0.08em] block mb-2" htmlFor="proof">Payment screenshot * (JPG, PNG, WebP, max 5 MB)</label>
                    <input id="proof" type="file" accept="image/jpeg,image/png,image/webp" onChange={(e) => { setProof(e.target.files?.[0] || null); setErrors((prev) => { const next = { ...prev }; delete next.paymentProof; return next; }); }} className="block w-full text-[13px]" />
                    {errors.paymentProof && <p className="mt-1 text-[12px] text-sale">{errors.paymentProof}</p>}
                  </div>
                  <Field id="checkout-tx-id" label="Transaction ID (optional)" value={form.transactionId} onChange={(v) => set("transactionId", v)} />
                </div>
              )}
            </section>

            {formError && <div role="alert" className="border border-sale/30 bg-[#FFF8F8] p-4 text-[13px] text-sale">{formError}</div>}

            <button type="submit" disabled={submitting} className="btn-primary w-full sm:w-auto disabled:opacity-60">{submitting ? "Placing order..." : "Place order"}</button>
          </div>

          <aside className="border border-line p-5 bg-white">
            <h2 className="text-[13px] font-bold uppercase tracking-[0.06em]">Order summary</h2>
            <div className="mt-4 divide-y divide-line">
              {items.map((line) => (
                <div key={line.key} className="py-3 flex gap-3 text-[13px]">
                  <img src={line.imageUrl || "/images/brand/pic.jpeg"} alt="" className="w-14 h-[72px] object-cover border border-line bg-surface" />
                  <div className="flex-1 min-w-0">
                    <p className="font-medium line-clamp-2">{line.name}</p>
                    <p className="text-[12px] text-muted">{[line.color, line.size && `Size ${line.size}`].filter(Boolean).join("  ")} x {line.quantity}</p>
                  </div>
                  <p className="font-semibold">{formatMoney(line.unitPrice * line.quantity)}</p>
                </div>
              ))}
            </div>
            <div className="mt-4">
              <label className="text-[11px] font-semibold uppercase tracking-[0.08em] block mb-2" htmlFor="coupon">Coupon code</label>
              <input id="coupon" value={form.couponCode} onChange={(e) => set("couponCode", e.target.value.toUpperCase())} className="w-full h-11 border border-line px-3 text-[13px]" placeholder="SOLEDROP-XXXXXX" />
              {quote?.couponError && form.couponCode ? <p className="mt-1 text-[12px] text-sale">{quote.couponError}</p> : null}
            </div>
            <div className="mt-4 space-y-2 text-[13px]">
              <Row label="Subtotal" value={formatMoney(quote?.subtotal ?? 0)} />
              <Row label="Product discount" value={`-${formatMoney(quote?.productDiscount ?? 0)}`} />
              <Row label="Coupon discount" value={`-${formatMoney(quote?.couponDiscount ?? 0)}`} />
              <Row label="COD surcharge" value={formatMoney(quote?.codSurcharge ?? 0)} />
              <div className="flex justify-between border-t border-line pt-2 font-semibold text-[15px]"><span>Total</span><span>{formatMoney(quote?.total ?? 0)}</span></div>
            </div>
            <p className="mt-4 text-[12px] text-muted">The server verifies prices, stock and coupon before placing the order.</p>
          </aside>
        </form>
      )}
    </main>
  );
}

function Field({ id, label, value, onChange, error, type = "text", placeholder, className, autoComplete }: { id?: string; label: string; value: string; onChange: (v: string) => void; error?: string; type?: string; placeholder?: string; className?: string; autoComplete?: string }) {
  const inputId = id || label.toLowerCase().replace(/[^a-z0-9]+/g, "-");
  return (
    <div className={className}>
      <label className="text-[11px] font-semibold uppercase tracking-[0.08em] block mb-2" htmlFor={inputId}>{label}</label>
      <input id={inputId} type={type} value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} autoComplete={autoComplete} className={`w-full h-11 border px-3 text-[13px] ${error ? "border-sale" : "border-line"}`} />
      {error && <p className="mt-1 text-[12px] text-sale">{error}</p>}
    </div>
  );
}
function Row({ label, value }: { label: string; value: string }) { return <div className="flex justify-between"><span className="text-muted">{label}</span><span>{value}</span></div>; }

