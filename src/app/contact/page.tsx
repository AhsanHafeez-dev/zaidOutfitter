import type { Metadata } from "next";
import { InfoPage } from "@/components/InfoPage";
export const metadata: Metadata = { title: "Contact Us" };
export default function ContactPage() {
  return (
    <InfoPage title="Contact Us" breadcrumb="Contact Us">
      <p>Need help with sizing, an order or an exchange? Reach our team using the details below.</p>
      <div className="border border-line p-5 space-y-2 text-ink">
        <p><strong>Phone:</strong> <a href="tel:+923170002289">+92 317 0002289</a></p>
        <p><strong>Email:</strong> <a href="mailto:Soledrop.site@gmail.com">Soledrop.site@gmail.com</a></p>
        <p><strong>Address:</strong> Lahore, Pakistan</p>
        <p><strong>Instagram:</strong> <a href="https://www.instagram.com/soledrop.site?dmpr=MTY0d3B5emQ4MmsyYw==" target="_blank" rel="noreferrer">@soledrop.site</a></p>
        <p><strong>Facebook:</strong> <a href="https://www.facebook.com/share/p/1AER5tJmy9/" target="_blank" rel="noreferrer">Apex Shoes on Facebook</a></p>
        <p><strong>X:</strong> <a href="https://x.com/soledropsite" target="_blank" rel="noreferrer">@soledropsite</a></p>
      </div>
      <p>Order enquiries: include your tracking number so we can help faster. See <a href="/track">Track Order</a> and <a href="/exchange-returns">Exchange &amp; Returns</a>.</p>
    </InfoPage>
  );
}
