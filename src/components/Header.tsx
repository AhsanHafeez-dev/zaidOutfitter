"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { Menu, Search, ShoppingBag, X } from "lucide-react";
import { usePathname } from "next/navigation";
import { cartCount, useHydrated, useShopStore } from "@/store/shop";

export function Header() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const hydrated = useHydrated();
  const cart = useShopStore((s) => s.cart);
  const setCartOpen = useShopStore((s) => s.setCartOpen);
  const setSearchOpen = useShopStore((s) => s.setSearchOpen);
  const count = hydrated ? cartCount(cart) : 0;
  useEffect(() => { setOpen(false); }, [pathname]);

  const nav = [
    ["Home", "/"],
    ["Shop All", "/products"],
    ["Search", "/search"],
    ["Track Order", "/track"],
    ["Contact Us", "/contact"],
  ];

  return (
    <header className="sticky top-0 z-[100] bg-white/95 backdrop-blur-sm border-b border-line">
      <div className="container-page h-[var(--header-height)] flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <button type="button" className="lg:hidden h-11 w-11 -ml-2 grid place-items-center" aria-label="Open menu" onClick={() => setOpen((v) => !v)}>
            {open ? <X size={20} strokeWidth={1.5} /> : <Menu size={20} strokeWidth={1.5} />}
          </button>
          <Link href="/" aria-label="Soledrop home" className="flex items-center">
            <img src="/images/brand/pic.jpeg" alt="Soledrop logo" className="h-10 md:h-12 w-auto block object-contain" />
          </Link>
        </div>
        <nav aria-label="Main navigation" className="hidden lg:flex items-center gap-8 ml-8 mr-auto">
          {nav.map(([label, href]) => (
            <Link key={href} href={href} className="text-[13px] font-semibold uppercase tracking-[0.08em] hover:text-muted">{label}</Link>
          ))}
        </nav>
        <div className="flex items-center gap-1">
          <button type="button" className="h-11 w-11 grid place-items-center" aria-label="Search" onClick={() => setSearchOpen(true)}>
            <Search size={20} strokeWidth={1.5} />
          </button>
          <Link href="/cart" className="relative h-11 w-11 grid place-items-center" aria-label={`Cart, ${count} items`} onClick={(e) => { if (pathname !== "/cart" && pathname !== "/checkout") { e.preventDefault(); setCartOpen(true); } }}>
            <ShoppingBag size={20} strokeWidth={1.5} />
            {count > 0 && <span className="absolute top-1 right-0 min-w-[18px] h-[18px] px-1 grid place-items-center bg-ink text-white text-[10px] font-bold leading-none">{count}</span>}
          </Link>
        </div>
      </div>
      {open && (
        <div className="lg:hidden border-t border-line bg-white">
          <nav className="container-page py-3 flex flex-col">
            {nav.map(([label, href]) => (
              <Link key={href} href={href} className="min-h-11 flex items-center text-[13px] font-semibold uppercase tracking-[0.08em]" onClick={() => setOpen(false)}>{label}</Link>
            ))}
            <Link href="/admin/login" className="min-h-11 flex items-center text-[13px] font-semibold uppercase tracking-[0.08em] text-muted" onClick={() => setOpen(false)}>Admin</Link>
          </nav>
        </div>
      )}
    </header>
  );
}
