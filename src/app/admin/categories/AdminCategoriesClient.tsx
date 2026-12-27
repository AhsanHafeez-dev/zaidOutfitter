"use client";

import { useState } from "react";
import { Trash2, Plus, Pencil, Upload, X } from "lucide-react";

type CatRow = {
  id: string;
  name: string;
  slug: string;
  description: string;
  imageUrl: string;
  sortOrder: number;
  isVisible: boolean;
  activeProducts: number;
};

async function uploadCategoryImage(file: File): Promise<string> {
  const fd = new FormData();
  fd.set("file", file);
  fd.set("folder", "categories");
  const res = await fetch("/api/admin/uploads", { method: "POST", body: fd });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data?.error?.message || "Image upload failed.");
  return data.url as string;
}

export default function AdminCategoriesClient({ initialCategories }: { initialCategories: CatRow[] }) {
  const [cats, setCats] = useState<CatRow[]>(initialCategories);
  const [name, setName] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [uploadingNew, setUploadingNew] = useState(false);
  const [sortOrder, setSortOrder] = useState("0");
  const [description, setDescription] = useState("");
  const [creating, setCreating] = useState(false);
  const [msg, setMsg] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [editing, setEditing] = useState<CatRow | null>(null);

  async function handleNewFile(file: File | undefined) {
    if (!file) return;
    setUploadingNew(true);
    setMsg(null);
    try {
      const url = await uploadCategoryImage(file);
      setImageUrl(url);
    } catch (e: any) {
      setMsg({ type: "err", text: e?.message || "Could not upload image." });
    } finally {
      setUploadingNew(false);
    }
  }

  async function create(e: React.FormEvent) {
    e.preventDefault();
    setCreating(true);
    setMsg(null);
    try {
      const res = await fetch("/api/admin/categories", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, imageUrl, sortOrder: Number(sortOrder) || 0, description, isVisible: true }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data?.error?.message || "Could not create category.");
      setCats((prev) => [...prev, { ...data.category, activeProducts: 0 }].sort((a, b) => a.sortOrder - b.sortOrder));
      setName("");
      setImageUrl("");
      setDescription("");
      setSortOrder("0");
      setMsg({ type: "ok", text: `Created "${data.category.name}".` });
    } catch (e: any) {
      setMsg({ type: "err", text: e?.message || "Could not create category." });
    } finally {
      setCreating(false);
    }
  }

  async function toggleVisible(c: CatRow) {
    setBusyId(c.id);
    setMsg(null);
    try {
      const res = await fetch(`/api/admin/categories/${c.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isVisible: !c.isVisible }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data?.error?.message || "Update failed.");
      setCats((prev) => prev.map((x) => (x.id === c.id ? { ...x, isVisible: data.category.isVisible } : x)));
    } catch (e: any) {
      setMsg({ type: "err", text: e?.message || "Update failed." });
    } finally {
      setBusyId(null);
    }
  }

  async function remove(c: CatRow) {
    setMsg(null);
    if (c.activeProducts === 0) {
      if (!window.confirm(`Delete category "${c.name}"?`)) return;
      const res = await fetch(`/api/admin/categories/${c.id}`, { method: "DELETE" });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) { setMsg({ type: "err", text: data?.error?.message || "Delete failed." }); return; }
      if (data.hidden) {
        setCats((prev) => prev.map((x) => (x.id === c.id ? { ...x, isVisible: false } : x)));
        setMsg({ type: "ok", text: `"${c.name}" was hidden to preserve historical product references.` });
      } else {
        setCats((prev) => prev.filter((x) => x.id !== c.id));
        setMsg({ type: "ok", text: `Deleted "${c.name}".` });
      }
      return;
    }

    if (!window.confirm(`"${c.name}" has ${c.activeProducts} active product(s). Soft-delete all of them and hide this category?`)) return;
    const res = await fetch(`/api/admin/categories/${c.id}`, {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "delete-all" }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) { setMsg({ type: "err", text: data?.error?.message || "Delete failed." }); return; }
    setCats((prev) => prev.map((x) => (x.id === c.id ? { ...x, isVisible: false, activeProducts: 0 } : x)));
    setMsg({ type: "ok", text: `Hidden "${c.name}" and soft-deleted ${data.softDeletedProducts} product(s).` });
  }

  return (
    <div className="space-y-6">
      <form onSubmit={create} className="bg-white border border-line p-5 space-y-4">
        <p className="text-[12px] font-bold uppercase tracking-[0.06em]">Add Category</p>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-[1.2fr_1.4fr_0.5fr_auto] gap-3 items-end">
          <label className="text-[11px] font-semibold uppercase tracking-[0.08em]">Name *
            <input value={name} onChange={(e) => setName(e.target.value)} required className="mt-1 w-full h-10 border border-line px-3 text-[13px] font-normal normal-case" />
          </label>
          <label className="text-[11px] font-semibold uppercase tracking-[0.08em]">Description
            <input value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Short category description" className="mt-1 w-full h-10 border border-line px-3 text-[13px] font-normal normal-case" />
          </label>
          <label className="text-[11px] font-semibold uppercase tracking-[0.08em]">Order
            <input type="number" min={0} value={sortOrder} onChange={(e) => setSortOrder(e.target.value)} className="mt-1 w-full h-10 border border-line px-3 text-[13px] font-normal normal-case" />
          </label>
          <button
            type="submit"
            disabled={creating || uploadingNew}
            className="h-10 px-4 bg-ink text-white border border-ink text-[12px] font-semibold uppercase tracking-[0.06em] inline-flex items-center justify-center gap-1.5 disabled:opacity-60"
          >
            <Plus size={14} /> {creating ? "Adding..." : "Add"}
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {imageUrl ? (
            <div className="relative w-16 h-16 border border-line bg-surface overflow-hidden">
              <img src={imageUrl} alt="New category preview" className="w-full h-full object-cover" />
              <button
                type="button"
                onClick={() => setImageUrl("")}
                className="absolute top-0.5 right-0.5 h-5 w-5 bg-white/90 border border-line grid place-items-center hover:border-sale text-sale"
                aria-label="Remove image"
              >
                <X size={11} />
              </button>
            </div>
          ) : null}
          <label className={`h-10 px-3 border border-line bg-white text-[12px] font-semibold uppercase tracking-[0.06em] inline-flex items-center gap-2 cursor-pointer hover:border-ink ${uploadingNew ? "opacity-60 pointer-events-none" : ""}`}>
            <Upload size={14} />
            {uploadingNew ? "Uploading..." : imageUrl ? "Change image" : "Upload image (Cloudinary)"}
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="sr-only"
              onChange={(e) => {
                handleNewFile(e.target.files?.[0]);
                e.target.value = "";
              }}
            />
          </label>
          <span className="text-[11px] text-muted">JPG, PNG, or WebP (max 8 MB)</span>
        </div>
      </form>

      {msg && (
        <div
          role={msg.type === "err" ? "alert" : "status"}
          className={`text-[13px] border p-3 flex items-center justify-between ${
            msg.type === "err" ? "border-sale/40 bg-[#FFF8F8] text-sale" : "border-line bg-white text-ink"
          }`}
        >
          <span>{msg.text}</span>
          <button type="button" onClick={() => setMsg(null)} aria-label="Dismiss"><X size={15} /></button>
        </div>
      )}

      <div className="bg-white border border-line overflow-x-auto">
        <table className="w-full text-left text-[13px] min-w-[700px]">
          <thead className="bg-surface text-[11px] uppercase tracking-[0.06em] text-muted border-b border-line">
            <tr>
              <th className="p-3 font-semibold">Category</th>
              <th className="p-3 font-semibold">Slug</th>
              <th className="p-3 font-semibold">Order</th>
              <th className="p-3 font-semibold">Products</th>
              <th className="p-3 font-semibold">Visibility</th>
              <th className="p-3 font-semibold text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {cats.map((c) => (
              <tr key={c.id} className="hover:bg-surface/40">
                <td className="p-3">
                  <div className="flex items-center gap-3">
                    <img src={c.imageUrl || "/images/brand/pic.jpeg"} alt={c.name} className="w-10 h-10 object-cover border border-line bg-surface shrink-0" />
                    <div className="min-w-0">
                      <span className="font-medium block truncate">{c.name}</span>
                      {c.description && <span className="text-[11px] text-muted block truncate max-w-[260px]">{c.description}</span>}
                    </div>
                  </div>
                </td>
                <td className="p-3 text-muted font-mono text-[12px]">{c.slug}</td>
                <td className="p-3">{c.sortOrder}</td>
                <td className="p-3">{c.activeProducts}</td>
                <td className="p-3">
                  <button
                    type="button"
                    disabled={busyId === c.id}
                    onClick={() => toggleVisible(c)}
                    className={`px-2 py-1 text-[10px] font-bold uppercase tracking-[0.06em] border ${c.isVisible ? "bg-ink text-white border-ink" : "border-line text-muted"}`}
                  >
                    {c.isVisible ? "Visible" : "Hidden"}
                  </button>
                </td>
                <td className="p-3">
                  <div className="flex items-center justify-end gap-1.5">
                    <button
                      type="button"
                      onClick={() => setEditing(c)}
                      className="h-9 px-2.5 border border-line inline-flex items-center gap-1 text-[11px] font-semibold uppercase hover:border-ink"
                    >
                      <Pencil size={13} /> Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => remove(c)}
                      className="h-9 px-2.5 border border-sale/40 text-sale inline-flex items-center gap-1 text-[11px] font-semibold uppercase hover:bg-sale hover:text-white transition-colors"
                    >
                      <Trash2 size={13} /> Delete
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {editing && (
        <EditCategoryModal
          category={editing}
          onClose={() => setEditing(null)}
          onSaved={(updated) => {
            setCats((prev) =>
              prev
                .map((x) => (x.id === updated.id ? { ...updated, activeProducts: x.activeProducts } : x))
                .sort((a, b) => a.sortOrder - b.sortOrder)
            );
            setEditing(null);
            setMsg({ type: "ok", text: `Updated "${updated.name}".` });
          }}
        />
      )}
    </div>
  );
}

function EditCategoryModal({
  category,
  onClose,
  onSaved,
}: {
  category: CatRow;
  onClose: () => void;
  onSaved: (updated: CatRow) => void;
}) {
  const [name, setName] = useState(category.name);
  const [slug, setSlug] = useState(category.slug);
  const [description, setDescription] = useState(category.description);
  const [imageUrl, setImageUrl] = useState(category.imageUrl);
  const [sortOrder, setSortOrder] = useState(String(category.sortOrder));
  const [isVisible, setIsVisible] = useState(category.isVisible);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleFile(file: File | undefined) {
    if (!file) return;
    setUploading(true);
    setError(null);
    try {
      const url = await uploadCategoryImage(file);
      setImageUrl(url);
    } catch (e: any) {
      setError(e?.message || "Image upload failed.");
    } finally {
      setUploading(false);
    }
  }

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      const res = await fetch(`/api/admin/categories/${category.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          slug: slug.trim() || undefined,
          description: description.trim(),
          imageUrl,
          sortOrder: Number(sortOrder) || 0,
          isVisible,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data?.error?.message || "Could not update category.");
      onSaved({ ...category, ...data.category });
    } catch (e: any) {
      setError(e?.message || "Save failed.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="fixed inset-0 z-[210] bg-black/50 flex items-center justify-center p-4" role="dialog" aria-modal="true">
      <div className="bg-white border border-line w-full max-w-[540px] max-h-[90vh] overflow-y-auto">
        <div className="p-4 border-b border-line flex items-center justify-between sticky top-0 bg-white">
          <h2 className="text-[14px] font-bold uppercase tracking-[0.06em]">Edit category</h2>
          <button type="button" onClick={onClose} aria-label="Close"><X size={18} /></button>
        </div>

        <form onSubmit={save} className="p-5 space-y-4">
          <label className="block text-[11px] font-semibold uppercase tracking-[0.08em]">Name *
            <input value={name} onChange={(e) => setName(e.target.value)} required className="mt-1 w-full h-10 border border-line px-3 text-[13px] font-normal normal-case" />
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="block text-[11px] font-semibold uppercase tracking-[0.08em]">Slug
              <input value={slug} onChange={(e) => setSlug(e.target.value)} className="mt-1 w-full h-10 border border-line px-3 text-[13px] font-mono font-normal normal-case" />
            </label>
            <label className="block text-[11px] font-semibold uppercase tracking-[0.08em]">Sort order
              <input type="number" min={0} value={sortOrder} onChange={(e) => setSortOrder(e.target.value)} className="mt-1 w-full h-10 border border-line px-3 text-[13px] font-normal normal-case" />
            </label>
          </div>
          <label className="block text-[11px] font-semibold uppercase tracking-[0.08em]">Description
            <textarea rows={3} value={description} onChange={(e) => setDescription(e.target.value)} className="mt-1 w-full border border-line p-3 text-[13px] font-normal normal-case" />
          </label>

          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.08em] mb-2">Category Image</p>
            <div className="flex flex-wrap items-center gap-3">
              <div className="relative w-20 h-20 border border-line bg-surface overflow-hidden">
                <img src={imageUrl || "/images/brand/pic.jpeg"} alt={name} className="w-full h-full object-cover" />
                {imageUrl && (
                  <button
                    type="button"
                    onClick={() => setImageUrl("")}
                    className="absolute top-0.5 right-0.5 h-5 w-5 bg-white/90 border border-line grid place-items-center text-sale hover:border-sale"
                    aria-label="Remove image"
                  >
                    <X size={11} />
                  </button>
                )}
              </div>
              <label className={`h-10 px-3 border border-line text-[12px] font-semibold uppercase tracking-[0.06em] inline-flex items-center gap-2 cursor-pointer hover:border-ink ${uploading ? "opacity-60 pointer-events-none" : ""}`}>
                <Upload size={14} />
                {uploading ? "Uploading..." : "Upload new image"}
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  className="sr-only"
                  onChange={(e) => {
                    handleFile(e.target.files?.[0]);
                    e.target.value = "";
                  }}
                />
              </label>
            </div>
            <p className="mt-1.5 text-[11px] text-muted">Uploaded to Cloudinary (JPG, PNG, or WebP, max 8 MB).</p>
          </div>

          <label className="flex items-center gap-2 text-[13px] cursor-pointer">
            <input type="checkbox" checked={isVisible} onChange={(e) => setIsVisible(e.target.checked)} />
            Visible on storefront
          </label>

          {error && <p role="alert" className="text-[13px] text-sale">{error}</p>}

          <div className="flex justify-end gap-2 pt-2 border-t border-line">
            <button type="button" onClick={onClose} className="btn-secondary">Cancel</button>
            <button type="submit" disabled={saving || uploading} className="btn-primary disabled:opacity-60">
              {saving ? "Saving..." : "Save changes"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
