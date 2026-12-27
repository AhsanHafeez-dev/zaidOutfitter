import type { Metadata } from "next";
import { InfoPage } from "@/components/InfoPage";

export const metadata: Metadata = { title: "About Us" };

export default function AboutPage() {
  return (
    <InfoPage title="About Apex Shoes" breadcrumb="About Us">
      <p>Apex Shoes makes everyday footwear for men, women and juniors across Pakistan. Clean lines, honest materials and practical silhouettes — built to move with you.</p>
      <h2>What we stand for</h2>
      <ul>
        <li>Plain language and clear pricing in PKR.</li>
        <li>Fit options across regular and wide lasts.</li>
        <li>Nationwide delivery in 5 to 7 working days.</li>
      </ul>
      <p>This storefront is a demonstration build with placeholder campaign artwork, product images and contact details.</p>
    </InfoPage>
  );
}
