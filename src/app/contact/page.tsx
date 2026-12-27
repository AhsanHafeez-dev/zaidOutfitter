import type { Metadata } from "next";
import Link from "next/link";
import { Mail, MapPin, Phone, Clock } from "lucide-react";
import { ContactForm } from "@/components/ContactForm";
import { WHATSAPP_HREF, WhatsAppIcon } from "@/components/WhatsAppButton";

export const metadata: Metadata = {
  title: "Contact Us | Soledrop",
  description: "Contact Soledrop via WhatsApp (+92 317 0002289), phone, or email for sizing, orders, and exchanges.",
};

export default function ContactPage() {
  return (
    <main className="container-page py-8 lg:py-12">
      <nav aria-label="Breadcrumb" className="text-[12px] text-muted mb-4">
        <Link href="/" className="hover:underline">Home</Link> / <span className="text-ink">Contact Us</span>
      </nav>

      <div className="max-w-[640px] mb-8">
        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">Customer Care</p>
        <h1 className="heading-hero mt-2">Contact Us</h1>
        <p className="mt-2 text-[14px] text-muted">
          Need help with sizing, an order, payment verification, or an exchange? Reach our team anytime on WhatsApp, phone, or email.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_380px] gap-8 items-start">
        <ContactForm />

        <aside className="space-y-4">
          <div className="border border-line bg-white p-6 space-y-4">
            <h2 className="text-[13px] font-bold uppercase tracking-[0.06em]">Direct Contact</h2>

            <a
              href={WHATSAPP_HREF}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-between gap-3 border border-[#25D366] bg-[#25D366] text-white px-4 py-3 text-[13px] font-semibold hover:bg-[#1ebe5d] transition-colors"
            >
              <span className="flex items-center gap-2.5">
                <WhatsAppIcon className="h-5 w-5" />
                Chat on WhatsApp
              </span>
              <span className="text-[12px] font-normal">+92 317 0002289</span>
            </a>

            <div className="space-y-3 pt-1 text-[13px]">
              <div className="flex items-start gap-3">
                <Phone size={16} className="mt-0.5 text-muted shrink-0" strokeWidth={1.75} />
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-muted">Phone</p>
                  <a href="tel:+923170002289" className="font-medium hover:underline">+92 317 0002289</a>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Mail size={16} className="mt-0.5 text-muted shrink-0" strokeWidth={1.75} />
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-muted">Email</p>
                  <a href="mailto:Soledrop.site@gmail.com" className="font-medium hover:underline break-all">Soledrop.site@gmail.com</a>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <MapPin size={16} className="mt-0.5 text-muted shrink-0" strokeWidth={1.75} />
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-muted">Location</p>
                  <p className="font-medium">DHA Karachi, Pakistan</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Clock size={16} className="mt-0.5 text-muted shrink-0" strokeWidth={1.75} />
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-muted">Support Hours</p>
                  <p className="font-medium">Mon – Sat, 10:00 AM – 8:00 PM PKT</p>
                </div>
              </div>
            </div>

            <div className="border-t border-line pt-4">
              <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-muted mb-2">Social</p>
              <div className="flex flex-wrap gap-2 text-[12px]">
                <a href="https://www.instagram.com/soledrop.site?dmpr=MTY0d3B5emQ4MmsyYw==" target="_blank" rel="noopener noreferrer" className="border border-line px-3 py-1.5 hover:border-ink">Instagram</a>
                <a href="https://www.facebook.com/share/p/1AER5tJmy9/" target="_blank" rel="noopener noreferrer" className="border border-line px-3 py-1.5 hover:border-ink">Facebook</a>
                <a href="https://x.com/soledropsite" target="_blank" rel="noopener noreferrer" className="border border-line px-3 py-1.5 hover:border-ink">X</a>
              </div>
            </div>
          </div>

          <div className="border border-line bg-surface p-5 text-[13px] space-y-2">
            <p className="text-[11px] font-bold uppercase tracking-[0.08em]">Quick Help</p>
            <ul className="space-y-1.5 text-muted">
              <li><Link href="/track" className="underline hover:text-ink">Track your order</Link></li>
              <li><Link href="/exchange-returns" className="underline hover:text-ink">Exchange &amp; returns policy</Link></li>
              <li><Link href="/size-guide" className="underline hover:text-ink">Size guide</Link></li>
              <li><Link href="/shipping" className="underline hover:text-ink">Shipping &amp; deliveries</Link></li>
            </ul>
          </div>
        </aside>
      </div>
    </main>
  );
}
