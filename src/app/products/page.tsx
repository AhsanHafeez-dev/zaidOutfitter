import type { Metadata } from "next";
import Link from "next/link";
import { getPublishedProducts, getVisibleCategories } from "@/lib/store";
import { formatMoney } from "@/lib/format";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "All Products | Soledrop",
  description: "Shop all Soledrop footwear and accessories across all categories and variants.",
};

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const category = typeof sp.category === "string" ? sp.category : "";
  const sort = typeof sp.sort === "string" ? sp.sort : "newest";
  const size = typeof sp.size === "string" ? sp.size : "";
  const color = typeof sp.color === "string" ? sp.color : "";
  const minPrice = Number(typeof sp.minPrice === "string" ? sp.minPrice : 0) || 0;
  const maxPrice = Number(typeof sp.maxPrice === "string" ? sp.maxPrice : 0) || 0;
  const page = Math.max(1, Number(typeof sp.page === "string" ? sp.page : 1) || 1);
  const pageSize = 24;

  const [allProducts, categories] = await Promise.all([
    getPublishedProducts(category ? { categorySlug: category } : undefined),
    getVisibleCategories(),
  ]);

  const allColors = [
    ...new Set(allProducts.flatMap((p) => p.variants.filter((v) => v.isActive).map((v) => v.color)).filter(Boolean)),
  ].sort();
  const allSizes = [
    ...new Set(allProducts.flatMap((p) => p.variants.filter((v) => v.isActive).map((v) => v.size)).filter(Boolean)),
  ].sort((a, b) => Number(a) - Number(b));

  let products = allProducts;
  if (color) products = products.filter((p) => p.variants.some((v) => v.isActive && v.color === color));
  if (size) products = products.filter((p) => p.variants.some((v) => v.isActive && v.size === size));
  if (minPrice) products = products.filter((p) => p.maxPrice >= minPrice);
  if (maxPrice) products = products.filter((p) => p.minPrice <= maxPrice);
  if (sort === "price_asc") products.sort((a, b) => a.minPrice - b.minPrice);
  else if (sort === "price_desc") products.sort((a, b) => b.minPrice - a.minPrice);
  else products.sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt));

  const totalPages = Math.max(1, Math.ceil(products.length / pageSize));
  const paged = products.slice((page - 1) * pageSize, page * pageSize);

  const makeHref = (patch: Record<string, string | number | undefined>) => {
    const q = new URLSearchParams();
    const merged = { category, sort, size, color, minPrice: minPrice || "", maxPrice: maxPrice || "", page, ...patch };
    for (const [k, v] of Object.entries(merged)) {
      if (v === undefined || v === "" || v === 0 || v === "0") continue;
      if (k === "page" && v === 1) continue;
      if (k === "sort" && v === "newest") continue;
      q.set(k, String(v));
    }
    const qs = q.toString();
    return `/products${qs ? `?${qs}` : ""}`;
  };

  return (
    <main className="container-page py-8">
      <nav aria-label="Breadcrumb" className="text-[12px] text-muted mb-4">
        <Link href="/" className="hover:underline">Home</Link> / <span className="text-ink">All Products</span>
      </nav>

      <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-4 mb-6">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">Catalogue</p>
          <h1 className="heading-hero mt-2">All Products</h1>
          <p className="mt-2 text-[13px] text-muted">
            {products.length} product{products.length === 1 ? "" : "s"} across all categories and variants.
          </p>
        </div>

        <form className="flex flex-wrap gap-2 items-end" action="/products" method="get">
          <label className="text-[11px] uppercase tracking-[0.06em]">
            Category
            <select name="category" defaultValue={category} className="mt-1 block h-11 border border-line px-3 bg-white text-[13px] min-w-[130px]">
              <option value="">All</option>
              {categories.map((c) => (
                <option key={c.id} value={c.slug}>{c.name}</option>
              ))}
            </select>
          </label>
          <label className="text-[11px] uppercase tracking-[0.06em]">
            Color
            <select name="color" defaultValue={color} className="mt-1 block h-11 border border-line px-3 bg-white text-[13px] min-w-[120px]">
              <option value="">All</option>
              {allColors.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </label>
          <label className="text-[11px] uppercase tracking-[0.06em]">
            Size
            <select name="size" defaultValue={size} className="mt-1 block h-11 border border-line px-3 bg-white text-[13px] min-w-[100px]">
              <option value="">All</option>
              {allSizes.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </label>
          <label className="text-[11px] uppercase tracking-[0.06em]">
            Min PKR
            <input name="minPrice" type="number" min={0} defaultValue={minPrice || ""} className="mt-1 block h-11 border border-line px-3 bg-white text-[13px] w-[110px]" />
          </label>
          <label className="text-[11px] uppercase tracking-[0.06em]">
            Max PKR
            <input name="maxPrice" type="number" min={0} defaultValue={maxPrice || ""} className="mt-1 block h-11 border border-line px-3 bg-white text-[13px] w-[110px]" />
          </label>
          <label className="text-[11px] uppercase tracking-[0.06em]">
            Sort
            <select name="sort" defaultValue={sort} className="mt-1 block h-11 border border-line px-3 bg-white text-[13px] min-w-[150px]">
              <option value="newest">Newest</option>
              <option value="price_asc">Price: low to high</option>
              <option value="price_desc">Price: high to low</option>
            </select>
          </label>
          <button className="h-11 px-5 bg-ink text-white text-[12px] font-semibold uppercase tracking-[0.08em] border border-ink">
            Apply
          </button>
        </form>
      </div>

      <div className="flex flex-wrap gap-2 mb-6">
        <Link
          href={makeHref({ category: "", page: 1 })}
          className={`min-h-9 px-3 inline-flex items-center border text-[11px] font-semibold uppercase tracking-[0.06em] ${!category ? "bg-ink text-white border-ink" : "border-line hover:border-ink"}`}
        >
          All
        </Link>
        {categories.map((c) => (
          <Link
            key={c.id}
            href={makeHref({ category: c.slug, page: 1 })}
            className={`min-h-9 px-3 inline-flex items-center border text-[11px] font-semibold uppercase tracking-[0.06em] ${category === c.slug ? "bg-ink text-white border-ink" : "border-line hover:border-ink"}`}
          >
            {c.name}
          </Link>
        ))}
      </div>

      {paged.length === 0 ? (
        <div className="py-16 text-center border border-line bg-surface">
          <p className="heading-section">No products found</p>
          <p className="mt-2 text-[13px] text-muted">Try clearing filters to view all products.</p>
          <Link href="/products" className="inline-flex mt-5 min-h-11 items-center px-5 border border-ink text-[12px] font-semibold uppercase tracking-[0.08em]">
            Clear filters
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-2 gap-y-6 md:gap-x-3 lg:gap-x-4">
          {paged.map((p) => {
            const colors = [...new Set(p.variants.filter((v) => v.isActive).map((v) => v.color).filter(Boolean))];
            const sizes = [...new Set(p.variants.filter((v) => v.isActive).map((v) => v.size).filter(Boolean))];
            return (
              <Link key={p.id} href={`/product/${p.slug}`} className="group block">
                <div className="aspect-[3/4] bg-surface overflow-hidden border border-line relative">
                  <img
                    src={p.mainImage}
                    alt={p.name}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-base ease-apex group-hover:scale-[1.03]"
                  />
                  {p.hasDiscount && (
                    <span className="absolute left-2 top-2 bg-sale text-white text-[10px] font-bold px-2 py-1 uppercase tracking-[0.06em]">
                      {p.discountPercent}% off
                    </span>
                  )}
                  {!p.inStock && (
                    <span className="absolute left-2 bottom-2 bg-white/95 text-ink text-[10px] font-bold px-2 py-1 uppercase tracking-[0.06em] border border-line">
                      Out of stock
                    </span>
                  )}
                </div>
                <p className="mt-2 text-[13px] font-medium line-clamp-2">{p.name}</p>
                <p className="mt-0.5 text-[11px] text-muted">
                  {p.category.name}
                  {colors.length > 0 ? ` · ${colors.length} color${colors.length === 1 ? "" : "s"}` : ""}
                  {sizes.length > 0 ? ` · ${sizes.length} size${sizes.length === 1 ? "" : "s"}` : ""}
                </p>
                <div className="mt-1 flex items-center gap-2">
                  <p className="text-[13px] font-semibold">
                    {p.minPrice === p.maxPrice ? formatMoney(p.minPrice) : `${formatMoney(p.minPrice)} - ${formatMoney(p.maxPrice)}`}
                  </p>
                  {p.compareAtPrice && p.compareAtPrice > p.minPrice && (
                    <p className="text-[12px] text-muted line-through">{formatMoney(p.compareAtPrice)}</p>
                  )}
                </div>
              </Link>
            );
          })}
        </div>
      )}

      {totalPages > 1 && (
        <nav className="mt-10 flex items-center justify-center gap-2" aria-label="Pagination">
          <Link
            href={makeHref({ page: Math.max(1, page - 1) })}
            aria-disabled={page <= 1}
            className={`min-h-11 px-4 inline-flex items-center border text-[12px] uppercase tracking-[0.06em] ${page <= 1 ? "pointer-events-none opacity-40 border-line" : "border-line hover:border-ink"}`}
          >
            Previous
          </Link>
          <span className="text-[12px] text-muted px-2">Page {page} of {totalPages}</span>
          <Link
            href={makeHref({ page: Math.min(totalPages, page + 1) })}
            aria-disabled={page >= totalPages}
            className={`min-h-11 px-4 inline-flex items-center border text-[12px] uppercase tracking-[0.06em] ${page >= totalPages ? "pointer-events-none opacity-40 border-line" : "border-line hover:border-ink"}`}
          >
            Next
          </Link>
        </nav>
      )}
    </main>
  );
}
