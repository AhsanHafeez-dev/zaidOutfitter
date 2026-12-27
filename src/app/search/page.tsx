import type { Metadata } from "next";
import Link from "next/link";
import { getPublishedProducts } from "@/lib/store";
import { formatMoney } from "@/lib/format";

export const metadata: Metadata = { title: "Search | Apex Shoes" };
export const dynamic = "force-dynamic";

export default async function SearchPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const sp = await searchParams;
  const q = typeof sp.q === "string" ? sp.q.trim() : "";
  const products = q ? await getPublishedProducts({ search: q }) : [];
  return (
    <main className="container-page py-8">
      <h1 className="heading-hero">Search</h1>
      <form action="/search" method="get" className="mt-6 flex gap-2 max-w-[640px]">
        <label className="sr-only" htmlFor="q">Search products</label>
        <input id="q" name="q" defaultValue={q} placeholder="Search by name or description" className="flex-1 h-12 border border-line px-3 text-[14px]" />
        <button className="h-12 px-5 bg-ink text-white text-[12px] font-semibold uppercase tracking-[0.08em] border border-ink">Search</button>
      </form>
      {q && <p className="mt-4 text-[13px] text-muted" aria-live="polite">{products.length} result{products.length === 1 ? "" : "s"} for {q}</p>}
      {q ? (
        products.length ? (
          <div className="mt-8 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-2 gap-y-6 md:gap-x-3 lg:gap-x-4">
            {products.map((p) => (
              <Link key={p.id} href={`/product/${p.slug}`} className="group block">
                <div className="aspect-[3/4] bg-surface overflow-hidden border border-line relative">
                  <img src={p.mainImage} alt={p.name} loading="lazy" className="h-full w-full object-cover transition-transform duration-base ease-apex group-hover:scale-[1.03]" />
                  {!p.inStock && <span className="absolute left-2 bottom-2 bg-white/95 text-ink text-[10px] font-bold px-2 py-1 uppercase tracking-[0.06em] border border-line">Out of stock</span>}
                </div>
                <p className="mt-2 text-[13px] font-medium line-clamp-2">{p.name}</p>
                <p className="mt-1 text-[12px] text-muted">{p.category.name}</p>
                <p className="mt-1 text-[13px] font-semibold">{p.minPrice === p.maxPrice ? formatMoney(p.minPrice) : `${formatMoney(p.minPrice)} - ${formatMoney(p.maxPrice)}`}</p>
              </Link>
            ))}
          </div>
        ) : <div className="mt-8 py-16 text-center border border-line"><p className="heading-section">No matches</p><p className="mt-2 text-[13px] text-muted">Try a different name or category.</p></div>
      ) : <p className="mt-8 text-[13px] text-muted">Enter a search term to find products.</p>}
    </main>
  );
}
