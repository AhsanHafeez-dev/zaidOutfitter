"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export function AuthForm({ mode }: { mode: "login" | "signup" }) {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true); setError("");
    const res = await fetch(`/api/auth/${mode}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(mode === "signup" ? { name, email, password } : { email, password }),
    });
    const data = await res.json();
    setLoading(false);
    if (!res.ok) { setError(data.error || "Something went wrong."); return; }
    router.push(data.role === "admin" ? "/admin" : "/account");
    router.refresh();
  }

  return (
    <div className="container-page py-8 max-w-[440px]">
      <h1 className="heading-hero">{mode === "login" ? "Log In" : "Sign Up"}</h1>
      <p className="mt-2 text-[13px] text-muted">
        {mode === "login" ? "Access your orders and saved details." : "Create an account for faster checkout."}
      </p>
      <form onSubmit={submit} className="mt-6 border border-line p-5 space-y-4">
        {error && <p role="alert" className="text-[13px] text-sale border border-sale p-3">{error}</p>}
        {mode === "signup" && (
          <div>
            <label htmlFor="auth-name" className="block text-[12px] font-semibold uppercase tracking-[0.06em] mb-1">Full name</label>
            <input id="auth-name" required value={name} onChange={(e) => setName(e.target.value)} className="field" />
          </div>
        )}
        <div>
          <label htmlFor="auth-email" className="block text-[12px] font-semibold uppercase tracking-[0.06em] mb-1">Email</label>
          <input id="auth-email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="field" />
        </div>
        <div>
          <label htmlFor="auth-password" className="block text-[12px] font-semibold uppercase tracking-[0.06em] mb-1">Password</label>
          <input id="auth-password" type="password" required minLength={mode === "signup" ? 8 : 1} value={password} onChange={(e) => setPassword(e.target.value)} className="field" />
        </div>
        <button type="submit" disabled={loading} className="btn-primary w-full">{loading ? "Please wait..." : mode === "login" ? "Log in" : "Create account"}</button>
        <p className="text-[12px] text-muted text-center">
          {mode === "login" ? <>New to Soledrop? <Link href="/signup" className="text-link text-ink">Sign up</Link></> : <>Already have an account? <Link href="/login" className="text-link text-ink">Log in</Link></>}
        </p>
      </form>
    </div>
  );
}
