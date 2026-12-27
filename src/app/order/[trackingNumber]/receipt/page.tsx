import type { Metadata } from "next";
import ReceiptClient from "./ReceiptClient";

export const metadata: Metadata = { title: "Receipt | Apex Shoes" };

export default function Page() {
  return <ReceiptClient />;
}
