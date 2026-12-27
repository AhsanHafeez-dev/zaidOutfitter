"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  async function submit(e: React.FormEvent) {
    e.preventDefault(); setLoading(true); setError(null);
    const res = await fetch("/api/admin/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email, password }) });
    const data = await res.json().catch(() => ({}));
    setLoading(false);
    if (!res.ok) { setError(data?.error?.message || "Login failed."); return; }
    router.push("/admin");
    router.refresh();
  }
  return (
    <main className="container-page py-12 max-w-[520px]">
      <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">Apex Shoes</p>
      <h1 className="heading-hero mt-2">Admin login</h1>
      <form onSubmit={submit} className="mt-8 space-y-4 border border-line p-5">
        <div>
          <label className="text-[11px] font-semibold uppercase tracking-[0.08em] block mb-2" htmlFor="email">Email</label>
          <input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full h-11 border border-line px-3 text-[13px]" autoComplete="username" required />
        </div>
        <div>
          <label className="text-[11px] font-semibold uppercase tracking-[0.08em] block mb-2" htmlFor="password">Password</label>
          <input id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} className="w-full h-11 border border-line px-3 text-[13px]" autoComplete="current-password" required />
        </div>
        {error && <p role="alert" className="text-[13px] text-sale">{error}</p>}
        <button disabled={loading} className="btn-primary w-full disabled:opacity-60">{loading ? "Signing in..." : "Sign in"}</button>
      </form>
      <p className="mt-4 text-[12px] text-muted">Use the admin credentials from your environment/seed.</p>
    </main>
  );
}
