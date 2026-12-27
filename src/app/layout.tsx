import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { AnnouncementBar } from "@/components/AnnouncementBar";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { SearchOverlay } from "@/components/SearchOverlay";
import { CartDrawer } from "@/components/CartDrawer";

const inter = Inter({ subsets: ["latin"], weight: ["400", "500", "600", "700", "800"], display: "swap", variable: "--font-inter" });
const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: "Apex Shoes | Footwear in Pakistan", template: "%s | Apex Shoes" },
  description: "Apex Shoes  sneakers, formal shoes, sandals and more. Prices in PKR. Delivery across Pakistan.",
  openGraph: { title: "Apex Shoes", description: "Footwear for everyday movement. Prices in PKR.", type: "website", siteName: "Apex Shoes", images: ["/images/brand/pic.jpeg"] },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#FFFFFF" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={inter.variable} style={{ ["--font-inter" as string]: inter.style.fontFamily }}>
      <body className="flex min-h-screen flex-col">
        <a href="#main-content" className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[999] focus:bg-ink focus:text-white focus:px-4 focus:py-3 text-[13px] uppercase">Skip to content</a>
        <AnnouncementBar />
        <Header />
        <main id="main-content" className="flex-1">{children}</main>
        <Footer />
        <SearchOverlay />
        <CartDrawer />
      </body>
    </html>
  );
}
