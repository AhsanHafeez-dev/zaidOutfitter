import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getPublishedProductBySlug, getRelatedProducts } from "@/lib/store";
import { formatMoney } from "@/lib/format";
import { ProductPurchase } from "@/components/ProductPurchase";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const product = await getPublishedProductBySlug(slug);
  if (!product) return { title: "Product not found" };
  return {
    title: `${product.name} | Apex Shoes`,
    description: product.description.replace(/<[^>]+>/g, " ").slice(0, 160),
    openGraph: { title: product.name, images: [product.mainImage], type: "website" },
  };
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const product = await getPublishedProductBySlug(slug);
  if (!product) notFound();
  const related = await getRelatedProducts(product.categoryId, product.id);

  return (
    <main className="container-page py-8">
      <nav aria-label="Breadcrumb" className="text-[12px] text-muted mb-4">
        <Link href="/" className="hover:underline">Home</Link> / <Link href={`/category/${product.category.slug}`} className="hover:underline">{product.category.name}</Link> / <span className="text-ink">{product.name}</span>
      </nav>
      <ProductPurchase product={product} />

      {related.length > 0 && (
        <section className="mt-14">
          <h2 className="heading-section">Related products</h2>
          <div className="mt-4 grid grid-cols-2 md:grid-cols-4 gap-x-2 gap-y-6 md:gap-x-3 lg:gap-x-4">
            {related.map((p) => (
              <Link key={p.id} href={`/product/${p.slug}`} className="group block">
                <div className="aspect-[3/4] bg-surface overflow-hidden border border-line">
                  <img src={p.mainImage} alt={p.name} loading="lazy" className="h-full w-full object-cover transition-transform duration-base ease-apex group-hover:scale-[1.03]" />
                </div>
                <p className="mt-2 text-[13px] font-medium line-clamp-2">{p.name}</p>
                <p className="mt-1 text-[13px] font-semibold">{p.minPrice === p.maxPrice ? formatMoney(p.minPrice) : `${formatMoney(p.minPrice)} - ${formatMoney(p.maxPrice)}`}</p>
              </Link>
            ))}
          </div>
        </section>
      )}
    </main>
  );
}
