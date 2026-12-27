"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { X, Search } from "lucide-react";
import { useShopStore } from "@/store/shop";

export function SearchOverlay() {
  const open = useShopStore((s) => s.searchOpen);
  const setOpen = useShopStore((s) => s.setSearchOpen);
  const [q, setQ] = useState("");
  const ref = useRef<HTMLInputElement>(null);
  const router = useRouter();
  useEffect(() => { if (open) setTimeout(() => ref.current?.focus(), 50); }, [open]);
  useEffect(() => { const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); }; document.addEventListener("keydown", onKey); return () => document.removeEventListener("keydown", onKey); }, [setOpen]);
  if (!open) return null;
  function submit(e: React.FormEvent) { e.preventDefault(); const v = q.trim(); if (!v) return; setOpen(false); router.push(`/search?q=${encodeURIComponent(v)}`); }
  return (
    <div className="fixed inset-0 z-[230] bg-black/45" role="dialog" aria-modal="true" aria-label="Search" onClick={() => setOpen(false)}>
      <div className="bg-white border-b border-line" onClick={(e) => e.stopPropagation()}>
        <div className="container-page py-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-[13px] font-bold uppercase tracking-[0.06em]">Search</h2>
            <button type="button" className="h-11 w-11 grid place-items-center" aria-label="Close search" onClick={() => setOpen(false)}><X size={20} strokeWidth={1.5} /></button>
          </div>
          <form onSubmit={submit} className="flex gap-2">
            <label className="sr-only" htmlFor="site-search">Search products</label>
            <div className="relative flex-1">
              <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
              <input id="site-search" ref={ref} value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search by name or description" className="w-full h-12 border border-line pl-10 pr-3 text-[14px] outline-none focus:border-ink" />
            </div>
            <button className="h-12 px-5 bg-ink text-white text-[12px] font-semibold uppercase tracking-[0.08em] border border-ink">Search</button>
          </form>
          <p className="mt-3 text-[12px] text-muted">Try sneakers, formal, or a product name.</p>
        </div>
      </div>
    </div>
  );
}
