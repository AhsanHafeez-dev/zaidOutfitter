"use client";

import { useState } from "react";

type Settings = {
  nayapayNumber: string;
  accountTitle: string;
  codSurcharge: number;
  homeCity: string;
};

export default function AdminSettingsClient({ initialSettings }: { initialSettings: Settings }) {
  const [form, setForm] = useState(initialSettings);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setMsg(null);
    const res = await fetch("/api/admin/settings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...form, codSurcharge: Number(form.codSurcharge) || 0 }),
    });
    const data = await res.json().catch(() => ({}));
    setSaving(false);
    if (!res.ok) { setMsg(data?.error?.message || "Could not save settings."); return; }
    setForm(data.settings);
    setMsg("Settings saved.");
  }

  return (
    <form onSubmit={save} className="bg-white border border-line p-6 max-w-[600px] space-y-4">
      <label className="block text-[11px] font-semibold uppercase tracking-[0.08em]">NayaPay number
        <input value={form.nayapayNumber} onChange={(e) => setForm({ ...form, nayapayNumber: e.target.value })} required className="mt-1 w-full h-11 border border-line px-3 text-[13px] font-normal normal-case" />
      </label>
      <label className="block text-[11px] font-semibold uppercase tracking-[0.08em]">Account title
        <input value={form.accountTitle} onChange={(e) => setForm({ ...form, accountTitle: e.target.value })} required className="mt-1 w-full h-11 border border-line px-3 text-[13px] font-normal normal-case" />
      </label>
      <label className="block text-[11px] font-semibold uppercase tracking-[0.08em]">COD surcharge outside home city (PKR)
        <input type="number" min={0} value={form.codSurcharge} onChange={(e) => setForm({ ...form, codSurcharge: Number(e.target.value) || 0 })} required className="mt-1 w-full h-11 border border-line px-3 text-[13px] font-normal normal-case" />
      </label>
      <label className="block text-[11px] font-semibold uppercase tracking-[0.08em]">Home city (free COD)
        <input value={form.homeCity} onChange={(e) => setForm({ ...form, homeCity: e.target.value })} required className="mt-1 w-full h-11 border border-line px-3 text-[13px] font-normal normal-case" />
      </label>
      {msg && <p role="status" className="text-[13px] text-muted">{msg}</p>}
      <button type="submit" disabled={saving} className="btn-primary disabled:opacity-60">{saving ? "Saving..." : "Save settings"}</button>
    </form>
  );
}
