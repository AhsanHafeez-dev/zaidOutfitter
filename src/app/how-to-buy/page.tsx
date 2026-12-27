import type { Metadata } from "next";
import { InfoPage } from "@/components/InfoPage";
export const metadata: Metadata = { title: "How To Buy" };
export default function HowToBuyPage() {
  return (
    <InfoPage title="How To Buy" breadcrumb="How To Buy">
      <h2>1. Choose your pair</h2>
      <p>Browse by category or use filters for size, color and price.</p>
      <h2>2. Select options</h2>
      <p>Pick the right color and size on the product page, then add to cart or buy now.</p>
      <h2>3. Checkout</h2>
      <p>Enter your delivery details, choose NayaPay transfer or Cash on Delivery, and place your order.</p>
      <h2>4. Track delivery</h2>
      <p>Use your tracking number on <a href="/track">Track Order</a>.</p>
    </InfoPage>
  );
}
