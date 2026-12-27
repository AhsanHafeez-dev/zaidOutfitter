"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Plus, Trash2, Pencil, ExternalLink, X, Search, Upload, Star } from "lucide-react";
import { formatMoney } from "@/lib/format";

type VariantRow = {
  id?: string;
  color: string;
  size: string;
  price: number | null;
  costPrice: number | null;
  imageUrl: string | null;
  stock: number;
  sku: string;
  isActive: boolean;
};

type ImageRow = { url: string; isMain: boolean };

type ProductRow = {
  id: string;
  name: string;
  slug: string;
  categoryId: string;
  categoryName: string;
  description: string;
  basePrice: number;
  costPrice: number;
  discountType: "PERCENT" | "FIXED" | null;
  discountValue: number | null;
  status: "DRAFT" | "PUBLISHED";
  mainImage: string;
  images: ImageRow[];
  variants: VariantRow[];
  couponsCount: number;
  createdAt: string;
};

type CategoryOption = { id: string; name: string; slug: string };

function mapServerProduct(p: any): ProductRow {
  return {
    id: p.id,
    name: p.name,
    slug: p.slug,
    categoryId: p.categoryId,
    categoryName: p.category?.name || "",
    description: p.description || "",
    basePrice: p.basePrice,
    costPrice: p.costPrice ?? 0,
    discountType: p.discountType ?? null,
    discountValue: p.discountValue ?? null,
    status: p.status,
    mainImage: p.images?.find((i: any) => i.isMain)?.url || p.images?.[0]?.url || "/images/brand/pic.jpeg",
    images: (p.images || []).map((i: any) => ({ url: i.url, isMain: i.isMain })),
    variants: (p.variants || []).map((v: any) => ({
      id: v.id,
      color: v.color || "",
      size: v.size || "",
      price: v.price ?? null,
      costPrice: v.costPrice ?? null,
      imageUrl: v.imageUrl ?? null,
      stock: v.stock ?? 0,
      sku: v.sku,
      isActive: v.isActive ?? true,
    })),
    couponsCount: p._count?.coupons ?? 0,
    createdAt: typeof p.createdAt === "string" ? p.createdAt : new Date(p.createdAt).toISOString(),
  };
}

export default function AdminProductsClient({
  initialProducts,
  categories,
}: {
  initialProducts: ProductRow[];
  categories: CategoryOption[];
}) {
  const [products, setProducts] = useState<ProductRow[]>(initialProducts);
  const [search, setSearch] = useState("");
  const [catFilter, setCatFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [busyId, setBusyId] = useState<string | null>(null);
  const [bulkBusy, setBulkBusy] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [editing, setEditing] = useState<ProductRow | null | "NEW">(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      if (catFilter !== "ALL" && p.categoryId !== catFilter) return false;
      if (statusFilter !== "ALL" && p.status !== statusFilter) return false;
      if (q && !p.name.toLowerCase().includes(q) && !p.slug.toLowerCase().includes(q) && !p.categoryName.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [products, search, catFilter, statusFilter]);

  const allFilteredSelected = filtered.length > 0 && filtered.every((p) => selected.has(p.id));

  function toggleAllFiltered() {
    setSelected((prev) => {
      const next = new Set(prev);
      if (allFilteredSelected) {
        filtered.forEach((p) => next.delete(p.id));
      } else {
        filtered.forEach((p) => next.add(p.id));
      }
      return next;
    });
  }

  function toggleOne(id: string) {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  async function deleteProduct(product: ProductRow) {
    if (!window.confirm(`Delete "${product.name}"? It will be removed from the storefront.`)) return;
    setBusyId(product.id);
    setFeedback(null);
    try {
      const res = await fetch(`/api/admin/products/${product.id}`, { method: "DELETE" });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data?.error?.message || "Delete failed.");
      setProducts((prev) => prev.filter((p) => p.id !== product.id));
      setSelected((prev) => {
        const next = new Set(prev);
        next.delete(product.id);
        return next;
      });
      setFeedback({ type: "ok", text: `Deleted "${product.name}".` });
    } catch (e: any) {
      setFeedback({ type: "err", text: e?.message || "Could not delete product." });
    } finally {
      setBusyId(null);
    }
  }

  async function bulkDelete() {
    const ids = [...selected];
    if (ids.length === 0) return;
    if (!window.confirm(`Delete ${ids.length} selected product${ids.length === 1 ? "" : "s"}?`)) return;
    setBulkBusy(true);
    setFeedback(null);
    let deleted = 0;
    const failed: string[] = [];
    for (const id of ids) {
      const res = await fetch(`/api/admin/products/${id}`, { method: "DELETE" });
      if (res.ok) deleted++;
      else failed.push(id);
    }
    const deletedSet = new Set(ids.filter((id) => !failed.includes(id)));
    setProducts((prev) => prev.filter((p) => !deletedSet.has(p.id)));
    setSelected(new Set(failed));
    setBulkBusy(false);
    setFeedback({
      type: failed.length ? "err" : "ok",
      text: failed.length
        ? `Deleted ${deleted} product(s). Failed to delete ${failed.length}.`
        : `Deleted ${deleted} product(s).`,
    });
  }

  async function toggleStatus(product: ProductRow) {
    const nextStatus = product.status === "PUBLISHED" ? "DRAFT" : "PUBLISHED";
    setBusyId(product.id);
    setFeedback(null);
    try {
      const res = await fetch(`/api/admin/products/${product.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data?.error?.message || "Update failed.");
      setProducts((prev) => prev.map((p) => (p.id === product.id ? mapServerProduct(data.product) : p)));
      setFeedback({ type: "ok", text: `"${product.name}" set to ${nextStatus}.` });
    } catch (e: any) {
      setFeedback({ type: "err", text: e?.message || "Could not update status." });
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-4">
      <div className="bg-white border border-line p-4 flex flex-wrap gap-3 items-center justify-between">
        <div className="flex flex-wrap gap-2 items-center flex-1 min-w-[260px]">
          <div className="relative flex-1 min-w-[200px] max-w-[320px]">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search name, slug, category..."
              className="w-full h-10 border border-line pl-9 pr-3 text-[13px]"
            />
          </div>
          <select value={catFilter} onChange={(e) => setCatFilter(e.target.value)} className="h-10 border border-line px-3 text-[13px] bg-white">
            <option value="ALL">All categories</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="h-10 border border-line px-3 text-[13px] bg-white">
            <option value="ALL">All statuses</option>
            <option value="PUBLISHED">Published</option>
            <option value="DRAFT">Draft</option>
          </select>
        </div>

        <div className="flex flex-wrap gap-2 items-center">
          {selected.size > 0 && (
            <button
              type="button"
              disabled={bulkBusy}
              onClick={bulkDelete}
              className="min-h-10 px-4 bg-sale text-white border border-sale text-[12px] font-semibold uppercase tracking-[0.06em] inline-flex items-center gap-1.5 disabled:opacity-60"
            >
              <Trash2 size={14} />
              {bulkBusy ? "Deleting..." : `Delete selected (${selected.size})`}
            </button>
          )}
          <button
            type="button"
            onClick={() => setEditing("NEW")}
            className="min-h-10 px-4 bg-ink text-white border border-ink text-[12px] font-semibold uppercase tracking-[0.06em] inline-flex items-center gap-1.5 hover:bg-white hover:text-ink transition-colors"
          >
            <Plus size={15} />
            Add product
          </button>
        </div>
      </div>

      {feedback && (
        <div
          role={feedback.type === "err" ? "alert" : "status"}
          className={`border p-3 text-[13px] flex items-center justify-between ${
            feedback.type === "err" ? "border-sale/40 bg-[#FFF8F8] text-sale" : "border-ink/20 bg-white text-ink"
          }`}
        >
          <span>{feedback.text}</span>
          <button type="button" onClick={() => setFeedback(null)} aria-label="Dismiss"><X size={15} /></button>
        </div>
      )}

      <div className="bg-white border border-line overflow-x-auto">
        <table className="w-full text-left text-[13px] min-w-[780px]">
          <thead className="bg-surface text-[11px] uppercase tracking-[0.06em] text-muted border-b border-line">
            <tr>
              <th className="p-3 w-10">
                <input type="checkbox" checked={allFilteredSelected} onChange={toggleAllFiltered} aria-label="Select all visible products" />
              </th>
              <th className="p-3 font-semibold">Product</th>
              <th className="p-3 font-semibold">Category</th>
              <th className="p-3 font-semibold">Price</th>
              <th className="p-3 font-semibold">Variants / Stock</th>
              <th className="p-3 font-semibold">Status</th>
              <th className="p-3 font-semibold text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={7} className="p-10 text-center text-muted">No products match your filter.</td>
              </tr>
            ) : (
              filtered.map((p) => {
                const totalStock = p.variants.reduce((s, v) => s + (v.isActive ? v.stock : 0), 0);
                const isBusy = busyId === p.id;
                return (
                  <tr key={p.id} className={`hover:bg-surface/40 ${selected.has(p.id) ? "bg-surface/50" : ""}`}>
                    <td className="p-3">
                      <input type="checkbox" checked={selected.has(p.id)} onChange={() => toggleOne(p.id)} aria-label={`Select ${p.name}`} />
                    </td>
                    <td className="p-3">
                      <div className="flex items-center gap-3">
                        <img src={p.mainImage} alt={p.name} className="w-12 h-14 object-cover border border-line bg-surface shrink-0" />
                        <div className="min-w-0">
                          <p className="font-medium truncate">{p.name}</p>
                          <p className="text-[11px] text-muted truncate">{p.slug}</p>
                        </div>
                      </div>
                    </td>
                    <td className="p-3 text-muted">{p.categoryName}</td>
                    <td className="p-3">
                      <p className="font-semibold">{formatMoney(p.basePrice)}</p>
                      {p.discountType && p.discountValue ? (
                        <p className="text-[11px] text-sale">
                          {p.discountType === "PERCENT" ? `${p.discountValue}% off` : `${formatMoney(p.discountValue)} off`}
                        </p>
                      ) : null}
                    </td>
                    <td className="p-3 text-[12px]">
                      <div>{p.variants.length} variant{p.variants.length === 1 ? "" : "s"}</div>
                      <div className={totalStock === 0 ? "text-sale font-medium" : "text-muted"}>
                        {totalStock === 0 ? "Out of stock" : `${totalStock} units`}
                      </div>
                    </td>
                    <td className="p-3">
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => toggleStatus(p)}
                        className={`px-2 py-1 text-[10px] font-bold uppercase tracking-[0.06em] border ${
                          p.status === "PUBLISHED" ? "border-ink bg-ink text-white" : "border-line bg-white text-muted"
                        }`}
                        title="Click to toggle status"
                      >
                        {p.status}
                      </button>
                    </td>
                    <td className="p-3">
                      <div className="flex items-center justify-end gap-1.5">
                        {p.status === "PUBLISHED" && (
                          <Link
                            href={`/product/${p.slug}`}
                            className="h-9 w-9 border border-line grid place-items-center hover:border-ink"
                            title="View on storefront"
                          >
                            <ExternalLink size={14} />
                          </Link>
                        )}
                        <button
                          type="button"
                          onClick={() => setEditing(p)}
                          className="h-9 px-2.5 border border-line inline-flex items-center gap-1 text-[11px] font-semibold uppercase hover:border-ink"
                        >
                          <Pencil size={13} /> Edit
                        </button>
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => deleteProduct(p)}
                          className="h-9 px-2.5 border border-sale/40 text-sale inline-flex items-center gap-1 text-[11px] font-semibold uppercase hover:bg-sale hover:text-white transition-colors disabled:opacity-50"
                        >
                          <Trash2 size={13} /> Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
      <p className="text-[12px] text-muted">Showing {filtered.length} of {products.length} products.</p>

      {editing && (
        <ProductModal
          product={editing === "NEW" ? null : editing}
          categories={categories}
          onClose={() => setEditing(null)}
          onSaved={(saved, isNew) => {
            setProducts((prev) => (isNew ? [saved, ...prev] : prev.map((p) => (p.id === saved.id ? saved : p))));
            setEditing(null);
            setFeedback({ type: "ok", text: isNew ? `Created "${saved.name}".` : `Saved "${saved.name}".` });
          }}
        />
      )}
    </div>
  );
}

async function uploadProductImage(file: File): Promise<string> {
  const fd = new FormData();
  fd.set("file", file);
  fd.set("folder", "products");
  const res = await fetch("/api/admin/uploads", { method: "POST", body: fd });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data?.error?.message || "Image upload failed.");
  return data.url as string;
}

function ProductModal({
  product,
  categories,
  onClose,
  onSaved,
}: {
  product: ProductRow | null;
  categories: CategoryOption[];
  onClose: () => void;
  onSaved: (p: ProductRow, isNew: boolean) => void;
}) {
  const isNew = !product;
  const [name, setName] = useState(product?.name || "");
  const [slug, setSlug] = useState(product?.slug || "");
  const [categoryId, setCategoryId] = useState(product?.categoryId || categories[0]?.id || "");
  const [description, setDescription] = useState(product?.description || "");
  const [basePrice, setBasePrice] = useState(String(product?.basePrice ?? 0));
  const [costPrice, setCostPrice] = useState(String(product?.costPrice ?? 0));
  const [discountType, setDiscountType] = useState<"" | "PERCENT" | "FIXED">(product?.discountType || "");
  const [discountValue, setDiscountValue] = useState(product?.discountValue != null ? String(product.discountValue) : "");
  const [status, setStatus] = useState<"DRAFT" | "PUBLISHED">(product?.status || "PUBLISHED");
  const [images, setImages] = useState<ImageRow[]>(product?.images || []);
  const [uploadingImages, setUploadingImages] = useState(false);
  const [uploadingVariantIdx, setUploadingVariantIdx] = useState<number | null>(null);
  const [variants, setVariants] = useState<VariantRow[]>(
    product?.variants.length
      ? product.variants
      : [{ color: "Black", size: "40", price: null, costPrice: null, imageUrl: null, stock: 5, sku: `APX-${Date.now().toString().slice(-5)}`, isActive: true }]
  );
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleProductFiles(files: FileList | null) {
    if (!files || files.length === 0) return;
    setUploadingImages(true);
    setError(null);
    try {
      const uploaded: ImageRow[] = [];
      for (const file of Array.from(files)) {
        const url = await uploadProductImage(file);
        uploaded.push({ url, isMain: false });
      }
      setImages((prev) => {
        const merged = [...prev, ...uploaded];
        if (!merged.some((img) => img.isMain) && merged.length > 0) {
          merged[0] = { ...merged[0], isMain: true };
        }
        return merged;
      });
    } catch (e: any) {
      setError(e?.message || "Could not upload image(s).");
    } finally {
      setUploadingImages(false);
    }
  }

  function setMainImage(idx: number) {
    setImages((prev) => prev.map((img, i) => ({ ...img, isMain: i === idx })));
  }

  function removeImage(idx: number) {
    setImages((prev) => {
      const next = prev.filter((_, i) => i !== idx);
      if (next.length > 0 && !next.some((img) => img.isMain)) {
        next[0] = { ...next[0], isMain: true };
      }
      return next;
    });
  }

  async function handleVariantFile(idx: number, file: File | undefined) {
    if (!file) return;
    setUploadingVariantIdx(idx);
    setError(null);
    try {
      const url = await uploadProductImage(file);
      updateVariant(idx, { imageUrl: url });
    } catch (e: any) {
      setError(e?.message || "Could not upload variant image.");
    } finally {
      setUploadingVariantIdx(null);
    }
  }

  function addVariant() {
    setVariants((prev) => [
      ...prev,
      { color: "", size: "", price: null, costPrice: null, imageUrl: null, stock: 0, sku: `SKU-${Date.now().toString().slice(-5)}-${prev.length + 1}`, isActive: true },
    ]);
  }

  function updateVariant(idx: number, patch: Partial<VariantRow>) {
    setVariants((prev) => prev.map((v, i) => (i === idx ? { ...v, ...patch } : v)));
  }

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (uploadingImages || uploadingVariantIdx !== null) {
      setError("Please wait for image uploads to finish before saving.");
      return;
    }
    setSaving(true);
    setError(null);

    const normalizedImages = images.length
      ? images.map((img, idx) => ({ url: img.url, isMain: images.some((x) => x.isMain) ? img.isMain : idx === 0 }))
      : [];

    const body = {
      name: name.trim(),
      slug: slug.trim() || undefined,
      categoryId,
      description,
      basePrice: Number(basePrice) || 0,
      costPrice: Number(costPrice) || 0,
      discountType: discountType || null,
      discountValue: discountType ? Number(discountValue) || 0 : null,
      status,
      images: normalizedImages,
      variants: variants.map((v) => ({
        id: v.id,
        color: v.color.trim(),
        size: v.size.trim(),
        price: v.price == null || String(v.price) === "" ? null : Number(v.price),
        costPrice: v.costPrice == null || String(v.costPrice) === "" ? null : Number(v.costPrice),
        imageUrl: v.imageUrl || null,
        stock: Number(v.stock) || 0,
        sku: v.sku.trim(),
        isActive: v.isActive,
      })),
    };

    try {
      const res = await fetch(isNew ? "/api/admin/products" : `/api/admin/products/${product!.id}`, {
        method: isNew ? "POST" : "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data?.error?.message || "Could not save product.");
      onSaved(mapServerProduct(data.product), isNew);
    } catch (err: any) {
      setError(err?.message || "Save failed.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="fixed inset-0 z-[210] bg-black/50 flex items-center justify-center p-4" role="dialog" aria-modal="true">
      <div className="bg-white border border-line w-full max-w-[900px] max-h-[90vh] overflow-y-auto">
        <div className="p-4 border-b border-line flex items-center justify-between sticky top-0 bg-white z-10">
          <h2 className="text-[14px] font-bold uppercase tracking-[0.06em]">{isNew ? "New product" : `Edit: ${product!.name}`}</h2>
          <button type="button" onClick={onClose} aria-label="Close"><X size={18} /></button>
        </div>

        <form onSubmit={save} className="p-5 space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="text-[11px] font-semibold uppercase tracking-[0.08em]">Name *
              <input value={name} onChange={(e) => setName(e.target.value)} required className="mt-1 w-full h-10 border border-line px-3 text-[13px] font-normal normal-case" />
            </label>
            <label className="text-[11px] font-semibold uppercase tracking-[0.08em]">Slug (optional)
              <input value={slug} onChange={(e) => setSlug(e.target.value)} className="mt-1 w-full h-10 border border-line px-3 text-[13px] font-normal normal-case" />
            </label>
            <label className="text-[11px] font-semibold uppercase tracking-[0.08em]">Category *
              <select value={categoryId} onChange={(e) => setCategoryId(e.target.value)} required className="mt-1 w-full h-10 border border-line px-3 text-[13px] bg-white font-normal normal-case">
                {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </label>
            <label className="text-[11px] font-semibold uppercase tracking-[0.08em]">Status
              <select value={status} onChange={(e) => setStatus(e.target.value as any)} className="mt-1 w-full h-10 border border-line px-3 text-[13px] bg-white font-normal normal-case">
                <option value="PUBLISHED">Published</option>
                <option value="DRAFT">Draft</option>
              </select>
            </label>
            <label className="text-[11px] font-semibold uppercase tracking-[0.08em]">Base price (PKR) *
              <input type="number" min={0} value={basePrice} onChange={(e) => setBasePrice(e.target.value)} required className="mt-1 w-full h-10 border border-line px-3 text-[13px] font-normal normal-case" />
            </label>
            <label className="text-[11px] font-semibold uppercase tracking-[0.08em]">Cost price (PKR)
              <input type="number" min={0} value={costPrice} onChange={(e) => setCostPrice(e.target.value)} className="mt-1 w-full h-10 border border-line px-3 text-[13px] font-normal normal-case" />
            </label>
            <label className="text-[11px] font-semibold uppercase tracking-[0.08em]">Discount type
              <select value={discountType} onChange={(e) => setDiscountType(e.target.value as any)} className="mt-1 w-full h-10 border border-line px-3 text-[13px] bg-white font-normal normal-case">
                <option value="">None</option>
                <option value="PERCENT">Percent (%)</option>
                <option value="FIXED">Fixed (PKR)</option>
              </select>
            </label>
            <label className="text-[11px] font-semibold uppercase tracking-[0.08em]">Discount value
              <input type="number" min={0} disabled={!discountType} value={discountValue} onChange={(e) => setDiscountValue(e.target.value)} className="mt-1 w-full h-10 border border-line px-3 text-[13px] font-normal normal-case disabled:bg-surface" />
            </label>
          </div>

          <label className="block text-[11px] font-semibold uppercase tracking-[0.08em]">Description (HTML or text)
            <textarea rows={3} value={description} onChange={(e) => setDescription(e.target.value)} className="mt-1 w-full border border-line p-3 text-[13px] font-normal normal-case" />
          </label>

          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-[11px] font-semibold uppercase tracking-[0.08em]">Product Images ({images.length})</p>
              <label className={`h-9 px-3 border border-ink bg-white text-[11px] font-semibold uppercase tracking-[0.06em] inline-flex items-center gap-1.5 cursor-pointer hover:bg-ink hover:text-white transition-colors ${uploadingImages ? "opacity-60 pointer-events-none" : ""}`}>
                <Upload size={13} />
                {uploadingImages ? "Uploading..." : "Upload image(s)"}
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  multiple
                  className="sr-only"
                  onChange={(e) => {
                    handleProductFiles(e.target.files);
                    e.target.value = "";
                  }}
                />
              </label>
            </div>
            <p className="text-[11px] text-muted">Images are uploaded directly to Cloudinary (JPG, PNG, or WebP, max 8 MB each). Click the star to choose the main image.</p>

            {images.length === 0 ? (
              <div className="border border-dashed border-line p-6 text-center text-[12px] text-muted">
                No product images uploaded yet.
              </div>
            ) : (
              <div className="grid grid-cols-3 sm:grid-cols-5 gap-3">
                {images.map((img, idx) => (
                  <div key={`${img.url}-${idx}`} className={`relative border bg-surface overflow-hidden group ${img.isMain ? "border-ink ring-1 ring-ink" : "border-line"}`}>
                    <div className="aspect-[3/4]">
                      <img src={img.url} alt={`Product image ${idx + 1}`} className="w-full h-full object-cover" />
                    </div>
                    {img.isMain && (
                      <span className="absolute left-1 top-1 bg-ink text-white text-[9px] font-bold uppercase tracking-[0.06em] px-1.5 py-0.5">
                        Main
                      </span>
                    )}
                    <div className="absolute right-1 top-1 flex gap-1">
                      {!img.isMain && (
                        <button
                          type="button"
                          onClick={() => setMainImage(idx)}
                          className="h-6 w-6 bg-white/95 border border-line grid place-items-center hover:border-ink"
                          title="Set as main image"
                          aria-label="Set as main image"
                        >
                          <Star size={11} />
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => removeImage(idx)}
                        className="h-6 w-6 bg-white/95 border border-line grid place-items-center text-sale hover:border-sale"
                        title="Remove image"
                        aria-label="Remove image"
                      >
                        <X size={12} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <p className="text-[11px] font-semibold uppercase tracking-[0.08em]">Variants ({variants.length})</p>
              <button type="button" onClick={addVariant} className="text-[11px] font-semibold uppercase tracking-[0.06em] underline">+ Add variant</button>
            </div>
            <div className="space-y-2 max-h-[320px] overflow-y-auto border border-line p-2">
              {variants.map((v, idx) => (
                <div key={v.id || idx} className="grid grid-cols-2 sm:grid-cols-[auto_1fr_0.65fr_0.75fr_0.55fr_1fr_auto] gap-2 items-center text-[12px] border-b border-line/60 last:border-b-0 pb-2 last:pb-0">
                  <div className="flex items-center gap-1.5">
                    {v.imageUrl ? (
                      <div className="relative w-10 h-10 border border-line bg-surface overflow-hidden shrink-0">
                        <img src={v.imageUrl} alt={`${v.color || "Variant"} image`} className="w-full h-full object-cover" />
                        <button
                          type="button"
                          onClick={() => updateVariant(idx, { imageUrl: null })}
                          className="absolute top-0 right-0 h-4 w-4 bg-white/95 text-sale grid place-items-center"
                          title="Clear variant image"
                          aria-label="Clear variant image"
                        >
                          <X size={10} />
                        </button>
                      </div>
                    ) : null}
                    <label
                      className={`h-10 px-2 border border-dashed border-line bg-surface/50 text-[10px] font-semibold uppercase tracking-[0.04em] inline-flex items-center gap-1 cursor-pointer hover:border-ink shrink-0 ${
                        uploadingVariantIdx === idx ? "opacity-60 pointer-events-none" : ""
                      }`}
                      title="Upload image for this variant (Cloudinary)"
                    >
                      <Upload size={12} />
                      <span>{uploadingVariantIdx === idx ? "..." : v.imageUrl ? "Swap" : "Img"}</span>
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        className="sr-only"
                        onChange={(e) => {
                          handleVariantFile(idx, e.target.files?.[0]);
                          e.target.value = "";
                        }}
                      />
                    </label>
                  </div>
                  <input placeholder="Color" value={v.color} onChange={(e) => updateVariant(idx, { color: e.target.value })} className="h-9 border border-line px-2" />
                  <input placeholder="Size" value={v.size} onChange={(e) => updateVariant(idx, { size: e.target.value })} className="h-9 border border-line px-2" />
                  <input placeholder="Price override" type="number" min={0} value={v.price ?? ""} onChange={(e) => updateVariant(idx, { price: e.target.value === "" ? null : Number(e.target.value) })} className="h-9 border border-line px-2" />
                  <input placeholder="Stock" type="number" min={0} value={v.stock} onChange={(e) => updateVariant(idx, { stock: Number(e.target.value) || 0 })} className="h-9 border border-line px-2" />
                  <input placeholder="SKU *" required value={v.sku} onChange={(e) => updateVariant(idx, { sku: e.target.value })} className="h-9 border border-line px-2 font-mono text-[11px]" />
                  <button type="button" onClick={() => setVariants((prev) => prev.filter((_, i) => i !== idx))} className="h-9 w-9 border border-line grid place-items-center text-sale hover:border-sale" aria-label="Remove variant">
                    <Trash2 size={13} />
                  </button>
                </div>
              ))}
            </div>
            <p className="mt-1.5 text-[11px] text-muted">Each variant can have its own photo uploaded to Cloudinary; if omitted, the main product image is used.</p>
          </div>

          {error && <p role="alert" className="text-[13px] text-sale">{error}</p>}

          <div className="flex justify-end gap-2 pt-2 border-t border-line">
            <button type="button" onClick={onClose} className="btn-secondary">Cancel</button>
            <button type="submit" disabled={saving || uploadingImages || uploadingVariantIdx !== null} className="btn-primary disabled:opacity-60">
              {saving ? "Saving..." : uploadingImages || uploadingVariantIdx !== null ? "Uploading..." : isNew ? "Create product" : "Save changes"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
