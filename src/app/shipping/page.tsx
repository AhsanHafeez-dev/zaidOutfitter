import type { Metadata } from "next";
import { InfoPage } from "@/components/InfoPage";
export const metadata: Metadata = { title: "Shipping & Deliveries" };
export default function ShippingPage() {
  return (
    <InfoPage title="Shipping & Deliveries" breadcrumb="Shipping & Deliveries">
      <h2>Delivery times</h2>
      <p>Orders are delivered across Pakistan. You can follow progress on the <a href="/track">Track Order</a> page.</p>
      <h2>Delivery charges</h2>
      <ul>
        <li>NayaPay transfer orders: no COD surcharge.</li>
        <li>Cash on Delivery in Karachi: no surcharge.</li>
        <li>Cash on Delivery outside Karachi: PKR 300 surcharge per order (shown at checkout).</li>
      </ul>
    </InfoPage>
  );
}
