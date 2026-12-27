import type { Metadata } from "next";
import { InfoPage } from "@/components/InfoPage";

export const metadata: Metadata = { title: "Retail Stores" };

const STORES = [
  ["Lahore", "Flagship — [address to be confirmed]", "+92 317 0002289"],
  ["Karachi", "Store — [address to be confirmed]", "+92 317 0002289"],
  ["Islamabad", "Store — [address to be confirmed]", "+92 317 0002289"],
];

export default function StoresPage() {
  return (
    <InfoPage title="Retail Stores" breadcrumb="Retail Stores">
      <p>Visit an Apex Shoes store to try on sizes and check stock in person. Store addresses are being confirmed — call or message us for the latest details.</p>
      <div className="grid gap-3 not-italic">
        {STORES.map(([city, address, phone]) => (
          <div key={city} className="border border-line p-4 text-ink">
            <h2>{city}</h2>
            <p className="text-[13px] text-muted mt-1">{address} · <a className="underline hover:text-ink" href="tel:+923170002289">{phone}</a></p>
          </div>
        ))}
      </div>
    </InfoPage>
  );
}
