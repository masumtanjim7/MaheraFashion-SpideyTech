import type { Metadata } from "next";
import { Geist, Cormorant_Garamond } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "@/store/auth";
import { WishlistProvider } from "@/store/wishlist";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const cormorant = Cormorant_Garamond({
  variable: "--font-cormorant",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
});

export const metadata: Metadata = {
  title: {
    default: "Mahera Fashion — Stay Stylish, Stay Confident",
    template: "%s | Mahera Fashion",
  },
  description: "Saree, Three Piece, Kurti, Abaya, Hijab, Lehenga o aro onek kichu — Mahera Fashion e.",
  icons: { icon: "/brandlogo.jpg" },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${geistSans.variable} ${cormorant.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col font-sans">
        <AuthProvider>
          <WishlistProvider>{children}</WishlistProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
