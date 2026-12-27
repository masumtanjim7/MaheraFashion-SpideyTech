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
const googleVerification = process.env.GOOGLE_SITE_VERIFICATION?.trim();

const ogImageUrl = `${env.siteUrl}/og-image.jpg`;

export const metadata: Metadata = {
  metadataBase: new URL(env.siteUrl),
  applicationName: "Mahera Fashion",
  title: {
    default: "Mahera Fashion — Stay Stylish, Stay Confident | Online Fashion Store Bangladesh",
    template: "%s | Mahera Fashion",
  },
  description:
    "Shop authentic Bangladeshi women's fashion at Mahera Fashion — Three Piece, Dhakai Jamdani & Silk Sarees, Kurtis, Modest Abayas, Hijabs, and Bridal Lehengas with nationwide Cash on Delivery.",
  keywords: [
    "Mahera Fashion",
    "Mahera Fashion Bangladesh",
    "maherafashion.com",
    "online fashion store Bangladesh",
    "three piece Bangladesh",
    "saree online Bangladesh",
    "Dhakai Jamdani saree",
    "kurti online Dhaka",
    "abaya collection Bangladesh",
    "bridal lehenga Bangladesh",
    "women clothing Dhaka",
    "modest fashion Bangladesh",
  ],
  authors: [{ name: "Mahera Fashion", url: env.siteUrl }],
  creator: "Mahera Fashion",
  publisher: "Mahera Fashion",
  category: "shopping",
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  ...(metaDomainVerification || googleVerification
    ? {
        verification: {
          ...(googleVerification ? { google: googleVerification } : {}),
          ...(metaDomainVerification
            ? {
                other: {
                  "facebook-domain-verification": metaDomainVerification,
                },
              }
            : {}),
        },
      }
    : {}),
  manifest: "/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "Mahera Fashion",
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    alternateLocale: ["bn_BD"],
    url: env.siteUrl,
    siteName: "Mahera Fashion",
    title: "Mahera Fashion — Stay Stylish, Stay Confident",
    description:
      "Authentic Bangladeshi and modest women's fashion — Three Piece, Sarees, Kurtis, Abayas, and Bridal wear delivered across all 64 districts.",
    images: [
      {
        url: ogImageUrl,
        secureUrl: ogImageUrl,
        width: 1200,
        height: 630,
        type: "image/jpeg",
        alt: "Mahera Fashion — Stay Stylish, Stay Confident",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Mahera Fashion — Stay Stylish, Stay Confident",
    description:
      "Authentic Bangladeshi and modest women's fashion — Three Piece, Sarees, Kurtis, Abayas, and Bridal wear delivered across Bangladesh.",
    images: [ogImageUrl],
  },
};

const organizationJsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": ["Organization", "ClothingStore"],
      "@id": `${env.siteUrl}/#organization`,
      name: "Mahera Fashion",
      alternateName: "Mahera Fashion Bangladesh",
      url: env.siteUrl,
      image: ogImageUrl,
      logo: {
        "@type": "ImageObject",
        url: `${env.siteUrl}/brandlogo.jpg`,
        width: 1254,
        height: 1254,
      },
      slogan: "Stay Stylish, Stay Confident",
      priceRange: "৳৳",
      currenciesAccepted: "BDT",
      paymentAccepted: "Cash on Delivery, bKash, Nagad",
      address: {
        "@type": "PostalAddress",
        addressLocality: "Dhaka",
        addressCountry: "BD",
      },
      areaServed: { "@type": "Country", name: "Bangladesh" },
      sameAs: [
        "https://www.facebook.com/maherafashion",
        "https://www.instagram.com/maherafashion",
      ],
    },
    {
      "@type": "WebSite",
      "@id": `${env.siteUrl}/#website`,
      url: env.siteUrl,
      name: "Mahera Fashion",
      inLanguage: "en-BD",
      publisher: { "@id": `${env.siteUrl}/#organization` },
      potentialAction: {
        "@type": "SearchAction",
        target: `${env.siteUrl}/products?search={search_term_string}`,
        "query-input": "required name=search_term_string",
      },
    },
  ],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${geistSans.variable} ${cormorant.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col font-sans">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationJsonLd) }}
        />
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
