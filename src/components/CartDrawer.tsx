"use client";
import { useRef } from "react";
import Link from "next/link";
import { Minus, Plus, X } from "lucide-react";
import { cartSubtotal, useShopStore } from "@/store/shop";
import { formatMoney } from "@/lib/format";
import { useFocusTrap } from "@/hooks/useFocusTrap";

export function CartDrawer() {
  const open = useShopStore((s) => s.cartOpen);
  const setOpen = useShopStore((s) => s.setCartOpen);
  const cart = useShopStore((s) => s.cart);
  const lastAdded = useShopStore((s) => s.lastAddedName);
  const setQuantity = useShopStore((s) => s.setQuantity);
  const removeItem = useShopStore((s) => s.removeItem);
  const ref = useRef<HTMLDivElement>(null);
  useFocusTrap(open, ref, () => setOpen(false));
  if (!open) return null;
  const subtotal = cartSubtotal(cart);

  return (
    <div className="fixed inset-0 z-[240]" role="dialog" aria-modal="true" aria-label="Shopping cart">
      <div className="absolute inset-0 bg-black/45" onClick={() => setOpen(false)} />
      <div ref={ref} tabIndex={-1} className="absolute right-0 top-0 bottom-0 w-[min(100%,420px)] bg-white flex flex-col shadow-overlay">
        <div className="h-14 px-4 border-b border-line flex items-center justify-between">
          <h2 className="text-[13px] font-bold uppercase tracking-[0.06em]">{cart.length ? "Item added to your cart" : "Your cart"}</h2>
          <button type="button" className="h-11 w-11 grid place-items-center" aria-label="Close cart" onClick={() => setOpen(false)}><X size={20} strokeWidth={1.5} /></button>
        </div>
        <div className="sr-only" aria-live="polite">{lastAdded ? `${lastAdded} added to your cart.` : ""}</div>
        {cart.length ? (
          <>
            <div className="flex-1 overflow-y-auto divide-y divide-line px-4">
              {cart.map((line) => (
                <div key={line.key} className="py-4 flex gap-3">
                  <Link href={`/product/${line.slug}`} onClick={() => setOpen(false)} className="w-20 shrink-0 aspect-[3/4] bg-surface border border-line">
                    <img src={line.imageUrl || "/images/brand/pic.jpeg"} alt={`${line.name} in ${line.color || "selected option"}`} className="h-full w-full object-cover" />
                  </Link>
                  <div className="flex-1 min-w-0 flex flex-col justify-between">
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <Link href={`/product/${line.slug}`} onClick={() => setOpen(false)} className="text-[13px] font-semibold uppercase leading-tight hover:underline">{line.name}</Link>
                        <button type="button" className="text-[11px] uppercase text-muted underline shrink-0 min-h-8" aria-label={`Remove ${line.name}`} onClick={() => removeItem(line.key)}>Remove</button>
                      </div>
                      <p className="text-[12px] text-muted mt-1">{[line.color, line.size && `Size ${line.size}`].filter(Boolean).join("  ") || "Standard"}</p>
                      <p className="text-[13px] font-semibold mt-2">{formatMoney(line.unitPrice * line.quantity)}</p>
                    </div>
                    <div className="inline-flex border border-line mt-3 w-fit">
                      <button type="button" className="h-9 w-9 grid place-items-center" aria-label="Decrease quantity" onClick={() => setQuantity(line.key, line.quantity - 1)}><Minus size={14} /></button>
                      <span className="w-8 text-center text-[13px] leading-9" aria-label={`Quantity ${line.quantity}`}>{line.quantity}</span>
                      <button type="button" className="h-9 w-9 grid place-items-center" aria-label="Increase quantity" onClick={() => setQuantity(line.key, line.quantity + 1)}><Plus size={14} /></button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <div className="border-t border-line p-4 space-y-3">
              <div className="flex items-center justify-between text-[14px] font-semibold"><span>Subtotal</span><span>{formatMoney(subtotal)}</span></div>
              <p className="text-[12px] text-muted">Prices in PKR. Final total, coupon and delivery are confirmed at checkout.</p>
              <div className="grid grid-cols-2 gap-2">
                <Link href="/cart" onClick={() => setOpen(false)} className="btn-secondary">View cart</Link>
                <Link href="/checkout" onClick={() => setOpen(false)} className="btn-primary">Check out</Link>
              </div>
              <button type="button" className="w-full min-h-11 text-[12px] uppercase tracking-[0.08em] underline" onClick={() => setOpen(false)}>Continue shopping</button>
            </div>
          </>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center p-6 text-center">
            <p className="heading-section">Your cart is empty</p>
            <p className="mt-2 text-[13px] text-muted">Find your next pair.</p>
            <Link href="/products" onClick={() => setOpen(false)} className="btn-primary mt-6">Shop all products</Link>
          </div>
        )}
      </div>
    </div>
  );
}
