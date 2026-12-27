import type { Metadata } from "next";
import ReceiptClient from "./ReceiptClient";

export const metadata: Metadata = { title: "Receipt | Soledrop" };

export default function Page() {
  return <ReceiptClient />;
}
