import type { Metadata } from "next";
import { Suspense } from "react";
import { getSettings } from "@/lib/settings";
import CheckoutClient from "./CheckoutClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Checkout | Apex Shoes",
  description: "Complete your Apex Shoes order with Cash on Delivery or NayaPay.",
};

export default async function CheckoutPage() {
  const settings = await getSettings();
  return (
    <Suspense fallback={<main className="container-page py-8"><p className="text-[13px] text-muted">Loading checkout...</p></main>}>
      <CheckoutClient settings={settings} />
    </Suspense>
  );
}
