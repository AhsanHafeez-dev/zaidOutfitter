import type { Metadata, Viewport } from "next";
import "./globals.css";
import { AnnouncementBar } from "@/components/AnnouncementBar";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { SearchOverlay } from "@/components/SearchOverlay";
import { CartDrawer } from "@/components/CartDrawer";
import { WhatsAppButton } from "@/components/WhatsAppButton";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: "Soledrop | Footwear in Pakistan", template: "%s | Soledrop" },
  description: "Soledrop — sneakers, formal shoes, sandals and more. Prices in PKR. Delivery across Pakistan.",
  openGraph: { title: "Soledrop", description: "Footwear for everyday movement. Prices in PKR.", type: "website", siteName: "Soledrop", images: ["/images/brand/pic.jpeg"] },
  icons: {
    icon: "/images/brand/pic.jpeg",
    shortcut: "/images/brand/pic.jpeg",
    apple: "/images/brand/pic.jpeg",
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#FFFFFF" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" style={{ ["--font-inter" as string]: '"Inter"' }}>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap"
        />
      </head>
      <body className="flex min-h-screen flex-col">
        <a href="#main-content" className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[999] focus:bg-ink focus:text-white focus:px-4 focus:py-3 text-[13px] uppercase">Skip to content</a>
        <AnnouncementBar />
        <Header />
        <main id="main-content" className="flex-1">{children}</main>
        <Footer />
        <SearchOverlay />
        <CartDrawer />
        <WhatsAppButton />
      </body>
    </html>
  );
}
