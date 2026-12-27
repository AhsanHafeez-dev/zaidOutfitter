"use client";

import { useState } from "react";
import { Mail } from "lucide-react";
import { WhatsAppIcon } from "./WhatsAppButton";

const WHATSAPP_NUMBER = "923170002289";
const SUPPORT_EMAIL = "Soledrop.site@gmail.com";

export function ContactForm() {
  const [name, setName] = useState("");
  const [contact, setContact] = useState("");
  const [subject, setSubject] = useState("Order enquiry");
  const [tracking, setTracking] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState<string | null>(null);

  function buildBody() {
    const lines = [
      `Name: ${name.trim()}`,
      `Phone / Email: ${contact.trim()}`,
      `Topic: ${subject}`,
    ];
    if (tracking.trim()) lines.push(`Tracking #: ${tracking.trim().toUpperCase()}`);
    lines.push("", message.trim());
    return lines.join("\n");
  }

  function validate() {
    if (name.trim().length < 2) return "Please enter your name.";
    if (contact.trim().length < 5) return "Please enter your phone number or email.";
    if (message.trim().length < 5) return "Please enter your message.";
    return null;
  }

  function sendWhatsApp(e: React.FormEvent) {
    e.preventDefault();
    const err = validate();
    if (err) {
      setError(err);
      setStatus(null);
      return;
    }
    setError(null);
    const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(buildBody())}`;
    window.open(url, "_blank", "noopener,noreferrer");
    setStatus("Opening WhatsApp with your message...");
  }

  function sendEmail() {
    const err = validate();
    if (err) {
      setError(err);
      setStatus(null);
      return;
    }
    setError(null);
    const subjectLine = tracking.trim()
      ? `${subject} (${tracking.trim().toUpperCase()})`
      : subject;
    const url = `mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent(subjectLine)}&body=${encodeURIComponent(buildBody())}`;
    window.location.href = url;
    setStatus("Opening your email app with your message...");
  }

  return (
    <form onSubmit={sendWhatsApp} className="border border-line bg-white p-6 space-y-4">
      <div>
        <h2 className="text-[14px] font-bold uppercase tracking-[0.06em]">Send a message</h2>
        <p className="mt-1 text-[13px] text-muted">
          Send directly on WhatsApp for the fastest reply, or open it in your email app.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <label className="block text-[11px] font-semibold uppercase tracking-[0.08em]">
          Full Name *
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Your name"
            className="mt-1.5 w-full h-11 border border-line px-3 text-[13px] font-normal normal-case"
          />
        </label>
        <label className="block text-[11px] font-semibold uppercase tracking-[0.08em]">
          Phone or Email *
          <input
            value={contact}
            onChange={(e) => setContact(e.target.value)}
            placeholder="03XX-XXXXXXX or email"
            className="mt-1.5 w-full h-11 border border-line px-3 text-[13px] font-normal normal-case"
          />
        </label>
        <label className="block text-[11px] font-semibold uppercase tracking-[0.08em]">
          Topic
          <select
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            className="mt-1.5 w-full h-11 border border-line px-3 text-[13px] bg-white font-normal normal-case"
          >
            <option value="Order enquiry">Order enquiry</option>
            <option value="Sizing help">Sizing help</option>
            <option value="Exchange & returns">Exchange &amp; returns</option>
            <option value="Payment help">Payment help</option>
            <option value="General question">General question</option>
          </select>
        </label>
        <label className="block text-[11px] font-semibold uppercase tracking-[0.08em]">
          Tracking # (optional)
          <input
            value={tracking}
            onChange={(e) => setTracking(e.target.value)}
            placeholder="APX-XXXX-XXXX"
            className="mt-1.5 w-full h-11 border border-line px-3 text-[13px] font-normal normal-case"
          />
        </label>
      </div>

      <label className="block text-[11px] font-semibold uppercase tracking-[0.08em]">
        Message *
        <textarea
          rows={4}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="How can we help you?"
          className="mt-1.5 w-full border border-line p-3 text-[13px] font-normal normal-case"
        />
      </label>

      {error && (
        <p role="alert" className="text-[13px] text-sale">
          {error}
        </p>
      )}
      {status && (
        <p role="status" className="text-[13px] text-success">
          {status}
        </p>
      )}

      <div className="flex flex-wrap gap-2 pt-1">
        <button
          type="submit"
          className="min-h-12 px-5 bg-[#25D366] text-white border border-[#25D366] hover:bg-[#1ebe5d] hover:border-[#1ebe5d] text-[12px] font-semibold uppercase tracking-[0.08em] inline-flex items-center gap-2 transition-colors"
        >
          <WhatsAppIcon className="h-5 w-5" />
          Send via WhatsApp
        </button>
        <button
          type="button"
          onClick={sendEmail}
          className="btn-secondary"
        >
          <Mail size={16} strokeWidth={1.75} />
          Send via Email
        </button>
      </div>
    </form>
  );
}
