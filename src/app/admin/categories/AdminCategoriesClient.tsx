"use client";

import { useState } from "react";
import { Trash2, Plus } from "lucide-react";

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

export default function AdminCategoriesClient({ initialCategories }: { initialCategories: CatRow[] }) {
  const [cats, setCats] = useState<CatRow[]>(initialCategories);
  const [name, setName] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [sortOrder, setSortOrder] = useState("0");
  const [description, setDescription] = useState("");
  const [msg, setMsg] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  async function create(e: React.FormEvent) {
    e.preventDefault();
    setMsg(null);
    const res = await fetch("/api/admin/categories", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, imageUrl, sortOrder: Number(sortOrder) || 0, description, isVisible: true }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) { setMsg(data?.error?.message || "Could not create category."); return; }
    setCats((prev) => [...prev, { ...data.category, activeProducts: 0 }].sort((a, b) => a.sortOrder - b.sortOrder));
    setName(""); setImageUrl(""); setDescription(""); setSortOrder("0");
    setMsg(`Created "${data.category.name}".`);
  }

  async function toggleVisible(c: CatRow) {
    setBusyId(c.id);
    const res = await fetch(`/api/admin/categories/${c.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isVisible: !c.isVisible }),
    });
    const data = await res.json().catch(() => ({}));
    setBusyId(null);
    if (!res.ok) { setMsg(data?.error?.message || "Update failed."); return; }
    setCats((prev) => prev.map((x) => (x.id === c.id ? { ...x, isVisible: data.category.isVisible } : x)));
  }

  async function remove(c: CatRow) {
    setMsg(null);
    if (c.activeProducts === 0) {
      if (!window.confirm(`Delete category "${c.name}"?`)) return;
      const res = await fetch(`/api/admin/categories/${c.id}`, { method: "DELETE" });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) { setMsg(data?.error?.message || "Delete failed."); return; }
      if (data.hidden) {
        setCats((prev) => prev.map((x) => (x.id === c.id ? { ...x, isVisible: false } : x)));
        setMsg(`"${c.name}" was hidden to preserve historical product references.`);
      } else {
        setCats((prev) => prev.filter((x) => x.id !== c.id));
        setMsg(`Deleted "${c.name}".`);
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
    if (!res.ok) { setMsg(data?.error?.message || "Delete failed."); return; }
    setCats((prev) => prev.map((x) => (x.id === c.id ? { ...x, isVisible: false, activeProducts: 0 } : x)));
    setMsg(`Hidden "${c.name}" and soft-deleted ${data.softDeletedProducts} product(s).`);
  }

  return (
    <div className="space-y-6">
      <form onSubmit={create} className="bg-white border border-line p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-[1.2fr_1.4fr_0.5fr_auto] gap-3 items-end">
        <label className="text-[11px] font-semibold uppercase tracking-[0.08em]">Name *
          <input value={name} onChange={(e) => setName(e.target.value)} required className="mt-1 w-full h-10 border border-line px-3 text-[13px] font-normal normal-case" />
        </label>
        <label className="text-[11px] font-semibold uppercase tracking-[0.08em]">Image URL
          <input value={imageUrl} onChange={(e) => setImageUrl(e.target.value)} placeholder="/images/categories/..." className="mt-1 w-full h-10 border border-line px-3 text-[13px] font-normal normal-case" />
        </label>
        <label className="text-[11px] font-semibold uppercase tracking-[0.08em]">Order
          <input type="number" min={0} value={sortOrder} onChange={(e) => setSortOrder(e.target.value)} className="mt-1 w-full h-10 border border-line px-3 text-[13px] font-normal normal-case" />
        </label>
        <button type="submit" className="h-10 px-4 bg-ink text-white border border-ink text-[12px] font-semibold uppercase tracking-[0.06em] inline-flex items-center justify-center gap-1.5">
          <Plus size={14} /> Add
        </button>
      </form>

      {msg && <p role="status" className="text-[13px] border border-line bg-white p-3">{msg}</p>}

      <div className="bg-white border border-line overflow-x-auto">
        <table className="w-full text-left text-[13px] min-w-[640px]">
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
                    <img src={c.imageUrl || "/images/brand/pic.jpeg"} alt={c.name} className="w-10 h-10 object-cover border border-line bg-surface" />
                    <span className="font-medium">{c.name}</span>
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
                <td className="p-3 text-right">
                  <button
                    type="button"
                    onClick={() => remove(c)}
                    className="h-9 px-2.5 border border-sale/40 text-sale inline-flex items-center gap-1 text-[11px] font-semibold uppercase hover:bg-sale hover:text-white transition-colors"
                  >
                    <Trash2 size={13} /> Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
