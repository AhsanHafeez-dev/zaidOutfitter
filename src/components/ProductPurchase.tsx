"use client";
import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { formatMoney } from "@/lib/format";
import { useShopStore } from "@/store/shop";

type Variant = { id: string; color: string; size: string; price: number | null; costPrice: number | null; imageUrl: string | null; stock: number; sku: string; isActive: boolean; effectivePrice: number; originalPrice: number; discountAmount: number; discountLabel: string | null; inStock: boolean };
type Product = {
  id: string; name: string; slug: string; description: string; basePrice: number; mainImage: string;
  category: { name: string; slug: string };
  images: { id: string; url: string; isMain: boolean }[];
  variants: Variant[];
};

export function ProductPurchase({ product }: { product: Product }) {
  const router = useRouter();
  const addItem = useShopStore((s) => s.addItem);
  const colors = [...new Set(product.variants.map((v) => v.color).filter(Boolean))];
  const [color, setColor] = useState(colors[0] || "");
  const sizes = [...new Set(product.variants.filter((v) => !color || v.color === color).map((v) => v.size).filter(Boolean))];
  const [size, setSize] = useState("");
  const [qty, setQty] = useState(1);
  const [msg, setMsg] = useState<string | null>(null);

  const selected = useMemo(() => {
    return product.variants.find((v) => (color ? v.color === color : true) && (size ? v.size === size : true) && (colors.length ? v.color === color : true) && (sizes.length ? v.size === size : true))
      || product.variants.find((v) => (!color || v.color === color) && (!size || v.size === size))
      || null;
  }, [product.variants, color, size, colors.length, sizes.length]);

  const displayVariant = selected || product.variants.find((v) => v.color === color) || product.variants[0] || null;
  const gallery = [
    ...(displayVariant?.imageUrl ? [displayVariant.imageUrl] : []),
    ...product.images.map((i) => i.url),
    product.mainImage,
  ].filter((v, i, a) => v && a.indexOf(v) === i);
  const [activeImg, setActiveImg] = useState(gallery[0] || product.mainImage);

  const currentImg = (displayVariant?.imageUrl && gallery.includes(displayVariant.imageUrl)) ? displayVariant.imageUrl : (gallery.includes(activeImg) ? activeImg : gallery[0]);

  function needsColor() { return colors.length > 0 && !color; }
  function needsSize() { return sizes.length > 0 && !size; }

  function validateSelection() {
    if (needsColor()) { setMsg("Please select a color."); return null; }
    if (needsSize()) { setMsg("Please select a size."); return null; }
    const v = product.variants.find((x) => (!colors.length || x.color === color) && (!sizes.length || x.size === size));
    if (!v) { setMsg("This combination is not available."); return null; }
    if (!v.isActive || v.stock <= 0) { setMsg("This option is out of stock."); return null; }
    if (qty > v.stock) { setMsg(`Only ${v.stock} left in stock.`); return null; }
    setMsg(null);
    return v;
  }

  function handleAdd() {
    const v = validateSelection();
    if (!v) return;
    addItem({ productId: product.id, variantId: v.id, slug: product.slug, name: product.name, color: v.color, size: v.size, imageUrl: v.imageUrl || product.mainImage, unitPrice: v.effectivePrice }, qty, v.stock);
  }

  function handleBuyNow() {
    const v = validateSelection();
    if (!v) return;
    // Buy now: go straight to checkout with only this item, leave cart unchanged.
    const item = { key: `${product.id}::${v.id}`, productId: product.id, variantId: v.id, slug: product.slug, name: product.name, color: v.color, size: v.size, imageUrl: v.imageUrl || product.mainImage, quantity: qty, unitPrice: v.effectivePrice };
    sessionStorage.setItem("apex_buynow", JSON.stringify([item]));
    router.push("/checkout?mode=buynow");
  }

  const price = displayVariant?.effectivePrice ?? product.basePrice;
  const original = displayVariant?.originalPrice ?? product.basePrice;
  const hasDiscount = original > price;
  const stockLabel = !displayVariant ? "" : !displayVariant.isActive ? "Unavailable" : displayVariant.stock <= 0 ? "Out of stock" : displayVariant.stock <= 5 ? `Only ${displayVariant.stock} left` : "In stock";

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12">
      <div>
        <div className="aspect-[3/4] bg-surface border border-line overflow-hidden">
          <img src={currentImg || product.mainImage} alt={product.name} className="w-full h-full object-cover" />
        </div>
        {gallery.length > 1 && (
          <div className="mt-3 grid grid-cols-5 gap-2">
            {gallery.slice(0, 8).map((img) => (
              <button key={img} type="button" onClick={() => setActiveImg(img)} className={`aspect-square border ${currentImg === img ? "border-ink" : "border-line"} bg-surface overflow-hidden`}>
                <img src={img} alt="" className="w-full h-full object-cover" />
              </button>
            ))}
          </div>
        )}
      </div>

      <div>
        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">{product.category.name}</p>
        <h1 className="heading-hero mt-2">{product.name}</h1>
        <div className="mt-3 flex items-center gap-3">
          <p className="text-[20px] font-semibold">{formatMoney(price)}</p>
          {hasDiscount && <p className="text-[14px] text-muted line-through">{formatMoney(original)}</p>}
          {hasDiscount && displayVariant?.discountLabel && <span className="bg-sale text-white text-[10px] font-bold px-2 py-1 uppercase tracking-[0.06em]">{displayVariant.discountLabel}</span>}
        </div>
        <p className="mt-2 text-[12px] text-muted" aria-live="polite">{stockLabel}</p>

        <div className="mt-6 space-y-5">
          {colors.length > 0 && (
            <fieldset>
              <legend className="text-[11px] font-semibold uppercase tracking-[0.08em] mb-2">Color: <span className="font-normal text-muted">{color || "Select a color"}</span></legend>
              <div className="flex flex-wrap gap-2">
                {colors.map((c) => {
                  const hasStock = product.variants.some((v) => v.color === c && v.isActive && v.stock > 0);
                  return (
                    <button key={c} type="button" onClick={() => { setColor(c); setSize(""); setMsg(null); const v = product.variants.find((x) => x.color === c && x.imageUrl); if (v?.imageUrl) setActiveImg(v.imageUrl); }}
                      className={`min-h-11 px-4 border text-[12px] uppercase tracking-[0.04em] ${color === c ? "bg-ink text-white border-ink" : "border-line hover:border-ink"} ${!hasStock ? "opacity-40" : ""}`}>
                      {c}
                    </button>
                  );
                })}
              </div>
            </fieldset>
          )}

          {sizes.length > 0 && (
            <fieldset>
              <legend className="text-[11px] font-semibold uppercase tracking-[0.08em] mb-2">Size: <span className="font-normal text-muted">{size || "Select a size"}</span></legend>
              <div className="flex flex-wrap gap-2">
                {sizes.map((s) => {
                  const v = product.variants.find((x) => (!color || x.color === color) && x.size === s);
                  const unavailable = !v || !v.isActive || v.stock <= 0;
                  return (
                    <button key={s} type="button" disabled={unavailable} onClick={() => { setSize(s); setMsg(null); }}
                      className={`min-h-11 min-w-11 px-3 border text-[12px] ${size === s ? "bg-ink text-white border-ink" : "border-line hover:border-ink"} ${unavailable ? "opacity-35 cursor-not-allowed line-through" : ""}`}
                      aria-label={`Size ${s}${unavailable ? ", unavailable" : ""}`}>
                      {s}
                    </button>
                  );
                })}
              </div>
            </fieldset>
          )}

          <div>
            <label className="text-[11px] font-semibold uppercase tracking-[0.08em] block mb-2" htmlFor="qty">Quantity</label>
            <div className="inline-flex border border-line">
              <button type="button" className="h-11 w-11 grid place-items-center" aria-label="Decrease quantity" onClick={() => setQty((q) => Math.max(1, q - 1))}>-</button>
              <input id="qty" type="number" min={1} max={20} value={qty} onChange={(e) => setQty(Math.max(1, Math.min(20, Number(e.target.value) || 1)))} className="w-14 text-center text-[14px] border-x border-line" />
              <button type="button" className="h-11 w-11 grid place-items-center" aria-label="Increase quantity" onClick={() => setQty((q) => Math.min(20, q + 1))}>+</button>
            </div>
          </div>

          {msg && <p role="alert" className="text-[13px] text-sale">{msg}</p>}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <button type="button" onClick={handleAdd} className="btn-secondary">Add to cart</button>
            <button type="button" onClick={handleBuyNow} className="btn-primary">Buy now</button>
          </div>
          <p className="text-[12px] text-muted">Prices in PKR. Taxes included where applicable. Delivery calculated at checkout.</p>
        </div>

        <div className="mt-8 border-t border-line pt-6">
          <h2 className="text-[12px] font-bold uppercase tracking-[0.08em] mb-3">Description</h2>
          <div className="prose prose-sm max-w-none text-[13px] text-muted leading-6 [&_p]:mb-2" dangerouslySetInnerHTML={{ __html: product.description || "<p>No description provided.</p>" }} />
        </div>
      </div>
    </div>
  );
}
