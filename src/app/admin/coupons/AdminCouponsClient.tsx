"use client";

import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";

type CouponRow = {
  id: string;
  code: string;
  type: "PERCENT" | "FIXED";
  value: number;
  usageLimit: number;
  usedCount: number;
  isActive: boolean;
  productId: string;
  productName: string;
};

export default function AdminCouponsClient({
  initialCoupons,
  products,
}: {
  initialCoupons: CouponRow[];
  products: Array<{ id: string; name: string }>;
}) {
  const [coupons, setCoupons] = useState<CouponRow[]>(initialCoupons);
  const [productId, setProductId] = useState(products[0]?.id || "");
  const [code, setCode] = useState("");
  const [type, setType] = useState<"PERCENT" | "FIXED">("PERCENT");
  const [value, setValue] = useState("10");
  const [usageLimit, setUsageLimit] = useState("50");
  const [msg, setMsg] = useState<string | null>(null);

  async function create(e: React.FormEvent) {
    e.preventDefault();
    setMsg(null);
    const res = await fetch("/api/admin/coupons", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        productId,
        code: code.trim() || undefined,
        type,
        value: Number(value) || 1,
        usageLimit: Number(usageLimit) || 1,
        isActive: true,
      }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) { setMsg(data?.error?.message || "Could not create coupon."); return; }
    setCoupons((prev) => [
      { ...data.coupon, productName: data.coupon.product.name },
      ...prev,
    ]);
    setCode("");
    setMsg(`Created coupon ${data.coupon.code}.`);
  }

  async function toggle(c: CouponRow) {
    const res = await fetch(`/api/admin/coupons/${c.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isActive: !c.isActive }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) { setMsg(data?.error?.message || "Update failed."); return; }
    setCoupons((prev) => prev.map((x) => (x.id === c.id ? { ...x, isActive: data.coupon.isActive } : x)));
  }

  async function remove(c: CouponRow) {
    if (!window.confirm(`Delete coupon "${c.code}"?`)) return;
    const res = await fetch(`/api/admin/coupons/${c.id}`, { method: "DELETE" });
    if (!res.ok) { setMsg("Could not delete coupon."); return; }
    setCoupons((prev) => prev.filter((x) => x.id !== c.id));
    setMsg(`Deleted coupon ${c.code}.`);
  }

  return (
    <div className="space-y-6">
      <form onSubmit={create} className="bg-white border border-line p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-[1.3fr_1fr_0.7fr_0.6fr_0.6fr_auto] gap-3 items-end">
        <label className="text-[11px] font-semibold uppercase tracking-[0.08em]">Product *
          <select value={productId} onChange={(e) => setProductId(e.target.value)} required className="mt-1 w-full h-10 border border-line px-3 text-[13px] bg-white font-normal normal-case">
            {products.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
          </select>
        </label>
        <label className="text-[11px] font-semibold uppercase tracking-[0.08em]">Code (optional)
          <input value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} placeholder="Auto-generate" className="mt-1 w-full h-10 border border-line px-3 text-[13px] font-normal normal-case" />
        </label>
        <label className="text-[11px] font-semibold uppercase tracking-[0.08em]">Type
          <select value={type} onChange={(e) => setType(e.target.value as any)} className="mt-1 w-full h-10 border border-line px-3 text-[13px] bg-white font-normal normal-case">
            <option value="PERCENT">Percent</option>
            <option value="FIXED">Fixed</option>
          </select>
        </label>
        <label className="text-[11px] font-semibold uppercase tracking-[0.08em]">Value
          <input type="number" min={1} value={value} onChange={(e) => setValue(e.target.value)} required className="mt-1 w-full h-10 border border-line px-3 text-[13px] font-normal normal-case" />
        </label>
        <label className="text-[11px] font-semibold uppercase tracking-[0.08em]">Limit
          <input type="number" min={1} value={usageLimit} onChange={(e) => setUsageLimit(e.target.value)} required className="mt-1 w-full h-10 border border-line px-3 text-[13px] font-normal normal-case" />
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
              <th className="p-3 font-semibold">Code</th>
              <th className="p-3 font-semibold">Product</th>
              <th className="p-3 font-semibold">Discount</th>
              <th className="p-3 font-semibold">Usage</th>
              <th className="p-3 font-semibold">Status</th>
              <th className="p-3 font-semibold text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {coupons.map((c) => (
              <tr key={c.id} className="hover:bg-surface/40">
                <td className="p-3 font-mono font-semibold">{c.code}</td>
                <td className="p-3 text-muted">{c.productName}</td>
                <td className="p-3">{c.type === "PERCENT" ? `${c.value}%` : `PKR ${c.value.toLocaleString("en-PK")}`}</td>
                <td className="p-3">{c.usedCount} / {c.usageLimit}</td>
                <td className="p-3">
                  <button type="button" onClick={() => toggle(c)} className={`px-2 py-1 text-[10px] font-bold uppercase tracking-[0.06em] border ${c.isActive ? "bg-ink text-white border-ink" : "border-line text-muted"}`}>
                    {c.isActive ? "Active" : "Inactive"}
                  </button>
                </td>
                <td className="p-3 text-right">
                  <button type="button" onClick={() => remove(c)} className="h-9 px-2.5 border border-sale/40 text-sale inline-flex items-center gap-1 text-[11px] font-semibold uppercase hover:bg-sale hover:text-white transition-colors">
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
