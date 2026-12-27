"use client";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { formatMoney, formatDateTimeKarachi } from "@/lib/format";

export default function ReceiptClient() {
  const params = useParams<{ trackingNumber: string }>();
  const trackingNumber = params.trackingNumber;
  const [phone, setPhone] = useState("");
  const [receipt, setReceipt] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [proofPhone, setProofPhone] = useState("");
  const [proofFile, setProofFile] = useState<File | null>(null);
  const [proofTx, setProofTx] = useState("");
  const [proofMsg, setProofMsg] = useState<string | null>(null);

  async function load(p = phone) {
    setLoading(true); setError(null);
    try {
      const qs = p ? `?phone=${encodeURIComponent(p)}` : "";
      const res = await fetch(`/api/orders/${encodeURIComponent(trackingNumber)}/receipt${qs}`);
      const data = await res.json();
      if (!res.ok) { setError(data?.error?.message || "Could not load receipt."); setReceipt(null); return; }
      setReceipt(data.receipt);
    } catch { setError("Could not load receipt."); }
    finally { setLoading(false); }
  }

  useEffect(() => { load(""); }, [trackingNumber]);

  async function uploadProof(e: React.FormEvent) {
    e.preventDefault();
    setProofMsg(null);
    if (!proofFile) return setProofMsg("Select a screenshot file.");
    const fd = new FormData();
    fd.set("phone", proofPhone || phone);
    fd.set("transactionId", proofTx);
    fd.set("paymentProof", proofFile);
    const res = await fetch(`/api/orders/${encodeURIComponent(trackingNumber)}/payment-proof`, { method: "POST", body: fd });
    const data = await res.json();
    if (!res.ok) { setProofMsg(data?.error?.message || "Upload failed."); return; }
    setProofMsg("Payment proof uploaded. It will be reviewed by admin.");
    load(proofPhone || phone);
  }

  if (!receipt && loading) return <main className="container-page py-8"><p className="text-[13px] text-muted">Loading receipt...</p></main>;

  return (
    <main className="container-page py-8 max-w-[900px]">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">Apex Shoes</p>
          <h1 className="heading-hero mt-2">Order receipt</h1>
        </div>
        {receipt && (
          <div className="flex gap-2 print:hidden">
            <button onClick={() => navigator.clipboard?.writeText(receipt.trackingNumber)} className="min-h-11 px-4 border border-line text-[12px] font-semibold uppercase tracking-[0.06em]">Copy tracking number</button>
            <button onClick={() => window.print()} className="min-h-11 px-4 border border-line text-[12px] font-semibold uppercase tracking-[0.06em]">Print</button>
            <button onClick={() => window.print()} className="min-h-11 px-4 bg-ink text-white border border-ink text-[12px] font-semibold uppercase tracking-[0.06em]">Download PDF</button>
          </div>
        )}
      </div>

      {error && !receipt && (
        <div className="mt-6 border border-line p-5 max-w-[520px]">
          <p className="text-[13px] text-sale" role="alert">{error}</p>
          <p className="mt-2 text-[13px] text-muted">Enter the mobile number used for this order to view the receipt.</p>
          <form onSubmit={(e) => { e.preventDefault(); load(phone); }} className="mt-4 flex gap-2">
            <input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="03XX-XXXXXXX" className="flex-1 h-11 border border-line px-3 text-[13px]" />
            <button className="h-11 px-4 bg-ink text-white text-[12px] font-semibold uppercase tracking-[0.06em]">View receipt</button>
          </form>
        </div>
      )}

      {receipt && (
        <div className="mt-8 space-y-6">
          <div className="border border-line p-5 grid grid-cols-1 sm:grid-cols-2 gap-4 text-[13px]">
            <div><p className="text-muted text-[11px] uppercase tracking-[0.08em]">Tracking number</p><p className="font-semibold mt-1">{receipt.trackingNumber}</p></div>
            <div><p className="text-muted text-[11px] uppercase tracking-[0.08em]">Date</p><p className="mt-1">{formatDateTimeKarachi(receipt.createdAt)}</p></div>
            <div><p className="text-muted text-[11px] uppercase tracking-[0.08em]">Payment method</p><p className="mt-1">{receipt.paymentMethod}</p></div>
            <div><p className="text-muted text-[11px] uppercase tracking-[0.08em]">Payment status</p><p className="mt-1">{String(receipt.paymentStatus).replaceAll("_", " ")}</p></div>
          </div>
          <div className="border border-line p-5 text-[13px]">
            <h2 className="text-[13px] font-bold uppercase tracking-[0.06em]">Customer & delivery</h2>
            <div className="mt-3 space-y-1 text-muted">
              <p><span className="text-ink">Name:</span> {receipt.customer.name}</p>
              <p><span className="text-ink">Phone:</span> {receipt.customer.phone}</p>
              {receipt.customer.email && <p><span className="text-ink">Email:</span> {receipt.customer.email}</p>}
              <p><span className="text-ink">City:</span> {receipt.customer.city}</p>
              <p><span className="text-ink">Address:</span> {receipt.customer.address}</p>
              <p><span className="text-ink">Street:</span> {receipt.customer.street}</p>
              {receipt.customer.landmark && <p><span className="text-ink">Landmark:</span> {receipt.customer.landmark}</p>}
            </div>
          </div>
          <div className="border border-line p-5">
            <h2 className="text-[13px] font-bold uppercase tracking-[0.06em]">Items</h2>
            <div className="mt-4 divide-y divide-line">
              {receipt.items.map((it: any) => (
                <div key={it.id} className="py-3 flex items-center justify-between gap-4 text-[13px]">
                  <div className="flex items-center gap-3">
                    <img src={it.imageUrl || "/images/brand/pic.jpeg"} alt="" className="w-14 h-16 object-cover border border-line bg-surface" />
                    <div>
                      <p className="font-medium">{it.productName}</p>
                      <p className="text-[12px] text-muted">{[it.color, it.size && `Size ${it.size}`].filter(Boolean).join(" · ")}</p>
                      <p className="text-[12px] text-muted">{formatMoney(it.unitPrice - it.unitDiscount)} × {it.quantity}</p>
                    </div>
                  </div>
                  <p className="font-semibold">{formatMoney(it.lineTotal)}</p>
                </div>
              ))}
            </div>
            <div className="mt-4 border-t border-line pt-4 space-y-1 text-[13px]">
              <div className="flex justify-between"><span className="text-muted">Subtotal</span><span>{formatMoney(receipt.subtotal)}</span></div>
              <div className="flex justify-between"><span className="text-muted">Product discount</span><span>-{formatMoney(receipt.productDiscount)}</span></div>
              <div className="flex justify-between"><span className="text-muted">Coupon {receipt.couponCode ? `(${receipt.couponCode})` : ""}</span><span>-{formatMoney(receipt.couponDiscount)}</span></div>
              <div className="flex justify-between"><span className="text-muted">COD surcharge</span><span>{formatMoney(receipt.codSurcharge)}</span></div>
              <div className="flex justify-between font-semibold text-[15px] pt-1"><span>Total</span><span>{formatMoney(receipt.total)}</span></div>
            </div>
          </div>

          {receipt.paymentMethod === "NAYAPAY" && receipt.paymentStatus !== "VERIFIED" && receipt.paymentStatus !== "PAID" && (
            <div className="border border-line p-5 print:hidden">
              <h2 className="text-[13px] font-bold uppercase tracking-[0.06em]">Upload / replace payment proof</h2>
              <p className="mt-2 text-[13px] text-muted">If your payment was rejected or you need to re-upload, submit a new screenshot.</p>
              <form onSubmit={uploadProof} className="mt-4 space-y-3 max-w-[520px]">
                <div><label className="text-[11px] font-semibold uppercase tracking-[0.08em] block mb-2">Mobile number used on order *</label><input value={proofPhone} onChange={(e) => setProofPhone(e.target.value)} placeholder="03XX-XXXXXXX" className="w-full h-11 border border-line px-3 text-[13px]" /></div>
                <div><label className="text-[11px] font-semibold uppercase tracking-[0.08em] block mb-2">Transaction ID (optional)</label><input value={proofTx} onChange={(e) => setProofTx(e.target.value)} className="w-full h-11 border border-line px-3 text-[13px]" /></div>
                <div><label className="text-[11px] font-semibold uppercase tracking-[0.08em] block mb-2">Payment screenshot *</label><input type="file" accept="image/jpeg,image/png,image/webp" onChange={(e) => setProofFile(e.target.files?.[0] || null)} className="block w-full text-[13px]" /></div>
                {proofMsg && <p className="text-[13px] text-muted" role="status">{proofMsg}</p>}
                <button className="btn-primary">Upload proof</button>
              </form>
            </div>
          )}
        </div>
      )}
    </main>
  );
}
