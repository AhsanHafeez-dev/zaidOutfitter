export const dynamic = "force-dynamic";
import type { Metadata } from "next";
import Link from "next/link";
import { getStorefrontHome } from "@/lib/store";
import { formatMoney } from "@/lib/format";

export const metadata: Metadata = {
  title: "Apex Shoes | Footwear in Pakistan",
  description: "Shop sneakers, formal shoes, sandals and more. Prices in PKR. Delivery across Pakistan.",
};

export default async function HomePage() {
  const { categories, products } = await getStorefrontHome();
  const newest = products.slice(0, 8);
  return (
    <main>
      <section className="relative w-full aspect-[4/5] lg:aspect-[21/9] bg-ink overflow-hidden">
        <video className="absolute inset-0 h-full w-full object-cover" autoPlay muted loop playsInline preload="metadata" poster="/images/brand/pic.jpeg">
          <source src="/videos/hero.mp4" type="video/mp4" />
        </video>
        <div className="absolute inset-0 bg-gradient-to-r from-black/70 via-black/25 to-transparent" />
        <div className="absolute inset-0 container-page flex flex-col justify-end lg:justify-center pb-10 text-white">
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em]">New Season</p>
          <h1 className="heading-hero mt-2 max-w-[520px] text-white">Built to Move</h1>
          <p className="mt-2 text-[13px] text-white/85 max-w-[380px]">Footwear for every day. Delivered across Pakistan.</p>
          <div className="mt-5 flex gap-2">
            <Link href="/products" className="min-h-11 inline-flex items-center px-5 bg-white text-ink text-[12px] font-semibold uppercase tracking-[0.08em] border border-white hover:bg-transparent hover:text-white">Shop All</Link>
            <Link href="/track" className="min-h-11 inline-flex items-center px-5 bg-transparent text-white text-[12px] font-semibold uppercase tracking-[0.08em] border border-white hover:bg-white hover:text-ink">Track Order</Link>
          </div>
        </div>
      </section>

      <section className="section-space">
        <div className="container-page flex items-end justify-between mb-4">
          <h2 className="heading-section">Shop by Category</h2>
          <Link href="/products" className="text-[12px] font-semibold uppercase tracking-[0.08em] underline">All products</Link>
        </div>
        <div className="container-page grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
          {categories.map((c) => (
            <Link key={c.id} href={`/category/${c.slug}`} className="group block">
              <div className="aspect-[3/4] bg-surface overflow-hidden border border-line">
                <img src={c.imageUrl || "/images/brand/pic.jpeg"} alt={c.name} loading="lazy" className="h-full w-full object-cover transition-transform duration-base ease-apex group-hover:scale-[1.03]" />
              </div>
              <p className="mt-2 text-[12px] font-semibold uppercase tracking-[0.06em] group-hover:underline">{c.name}</p>
            </Link>
          ))}
          {categories.length === 0 && <p className="text-[13px] text-muted">No categories yet. Add categories in the admin panel.</p>}
        </div>
      </section>

      <section className="section-space">
        <div className="container-page flex items-end justify-between mb-4">
          <h2 className="heading-section">Newest Products</h2>
          <Link href="/products" className="text-[12px] font-semibold uppercase tracking-[0.08em] underline">View all</Link>
        </div>
        <div className="container-page grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-2 gap-y-6 md:gap-x-3 lg:gap-x-4">
          {newest.map((p) => (
            <Link key={p.id} href={`/product/${p.slug}`} className="group block">
              <div className="aspect-[3/4] bg-surface overflow-hidden border border-line">
                <img src={p.mainImage} alt={p.name} loading="lazy" className="h-full w-full object-cover transition-transform duration-base ease-apex group-hover:scale-[1.03]" />
              </div>
              <p className="mt-2 text-[13px] font-medium line-clamp-2">{p.name}</p>
              <p className="mt-1 text-[12px] text-muted">{p.category.name}</p>
              <p className="mt-1 text-[13px] font-semibold">{p.minPrice === p.maxPrice ? formatMoney(p.minPrice) : `${formatMoney(p.minPrice)} - ${formatMoney(p.maxPrice)}`}</p>
            </Link>
          ))}
          {newest.length === 0 && <p className="text-[13px] text-muted">No products yet. Add products in the admin panel.</p>}
        </div>
      </section>
    </main>
  );
}

