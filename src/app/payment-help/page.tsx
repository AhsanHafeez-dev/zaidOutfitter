import type { Metadata } from "next";
import { InfoPage } from "@/components/InfoPage";

export const metadata: Metadata = { title: "Payment Help" };

export default function PaymentHelpPage() {
  return (
    <InfoPage title="Payment Help" breadcrumb="Payment Help">
      <h2>Cash on Delivery</h2>
      <p>Pay in cash when your order arrives. A PKR 250 delivery fee applies to cash on delivery orders.</p>
      <h2>Prepaid payments</h2>
      <p>Prepaid orders ship free. A test-mode payment stub is available in checkout for development and demonstration; no card details are collected or stored.</p>
      <h2>Instalments</h2>
      <p>Instalment messaging is shown only when a live payment provider is connected. Apex Shoes never stores card details.</p>
      <h2>Need help?</h2>
      <p>Reach out through our <a href="/contact">Contact page</a> with your order number.</p>
    </InfoPage>
  );
}
