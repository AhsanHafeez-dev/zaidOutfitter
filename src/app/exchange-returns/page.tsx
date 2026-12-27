import type { Metadata } from "next";
import { InfoPage } from "@/components/InfoPage";

export const metadata: Metadata = { title: "Exchange & Returns" };

export default function ExchangeReturnsPage() {
  return (
    <InfoPage title="Exchange & Returns" breadcrumb="Exchange & Returns">
      <h2>14-day window</h2>
      <p>Exchange or return unworn shoes in their original packaging within 14 days of delivery. Please keep the order number and packaging intact.</p>
      <h2>How to request an exchange</h2>
      <ul>
        <li>Contact <a href="/contact">Customer Care</a> with your order number and the size you need.</li>
        <li>Hand the parcel to the courier at your doorstep when pickup is arranged.</li>
        <li>Once received and inspected, your replacement is dispatched in 5 to 7 working days.</li>
      </ul>
      <h2>Conditions</h2>
      <p>Items must be unworn, unwashed and free of scuffs or odour. Sale items are eligible for exchange subject to stock availability.</p>
    </InfoPage>
  );
}
