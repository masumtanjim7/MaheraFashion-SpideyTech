import { Suspense } from "react";
import type { Metadata, Viewport } from "next";
import { Geist, Cormorant_Garamond } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "@/store/auth";
import { WishlistProvider } from "@/store/wishlist";
import MetaPixel from "@/components/analytics/MetaPixel";
import { env } from "@/lib/env";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const cormorant = Cormorant_Garamond({
  variable: "--font-cormorant",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
});

export const viewport: Viewport = {
  themeColor: "#6e1a3c",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

const metaDomainVerification = process.env.META_DOMAIN_VERIFICATION?.trim();

export const metadata: Metadata = {
  metadataBase: new URL(env.siteUrl),
  title: {
    default: "Mahera Fashion — Stay Stylish, Stay Confident",
    template: "%s | Mahera Fashion",
  },
  description:
    "Shop authentic sarees, three pieces, kurtis, abayas, hijabs, lehengas, and accessories at Mahera Fashion.",
  ...(metaDomainVerification
    ? {
        verification: {
          other: {
            "facebook-domain-verification": metaDomainVerification,
          },
        },
      }
    : {}),
  manifest: "/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "Mahera Fashion",
  },
  icons: {
    icon: [
      { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: "/icons/apple-touch-icon.png",
  },
  openGraph: {
    type: "website",
    siteName: "Mahera Fashion",
    title: "Mahera Fashion — Stay Stylish, Stay Confident",
    description:
      "Authentic Dhakai Jamdani, Silk sarees, three pieces, kurtis, abayas, and bridal wear delivered across Bangladesh.",
    images: [{ url: "/brandlogo.jpg", width: 1254, height: 1254, alt: "Mahera Fashion" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Mahera Fashion — Stay Stylish, Stay Confident",
    description: "Authentic Bangladeshi and modest women's fashion delivered nationwide.",
    images: ["/brandlogo.jpg"],
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${geistSans.variable} ${cormorant.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col font-sans">
        <Suspense fallback={null}>
          <MetaPixel />
        </Suspense>
        <AuthProvider>
          <WishlistProvider>{children}</WishlistProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
