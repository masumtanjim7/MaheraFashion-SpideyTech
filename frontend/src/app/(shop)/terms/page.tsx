import type { Metadata } from "next";
import Link from "next/link";

import { env } from "@/lib/env";

export const metadata: Metadata = {
  title: "Terms & Conditions",
  description: "Simple and clear terms of use for shopping at Mahera Fashion.",
  alternates: { canonical: "/terms" },
  openGraph: {
    type: "website",
    siteName: "Mahera Fashion",
    url: `${env.siteUrl}/terms`,
    title: "Terms & Conditions | Mahera Fashion",
    description: "Simple and clear terms of use for shopping at Mahera Fashion.",
    images: [{ url: `${env.siteUrl}/og-image.jpg`, width: 1200, height: 630, alt: "Mahera Fashion Terms & Conditions" }],
  },
};

export default function TermsPage() {
  return (
    <div className="mx-auto max-w-4xl space-y-8 px-4 py-10 sm:px-6 sm:py-14">
      <div className="text-center">
        <p className="text-xs font-semibold uppercase tracking-[0.25em] text-gold-600">Store Guidelines</p>
        <h1 className="mt-1 font-serif text-4xl font-semibold text-brand-700 sm:text-5xl">Terms &amp; Conditions</h1>
        <p className="mt-2 text-xs text-foreground/60">Last updated: December 2026</p>
      </div>

      <div className="glass-surface space-y-6 rounded-3xl p-6 text-sm leading-relaxed text-foreground/80 sm:p-9">
        <section>
          <h2 className="font-serif text-2xl font-semibold text-brand-700">1. General</h2>
          <p className="mt-2">
            By using the Mahera Fashion website and placing an order, you agree to these simple terms. We may update
            them occasionally to improve our service.
          </p>
        </section>

        <section>
          <h2 className="font-serif text-2xl font-semibold text-brand-700">2. Pricing &amp; Availability</h2>
          <p className="mt-2">
            All product prices are shown in <b>Bangladeshi Taka (৳ BDT)</b>. While we keep our stock updated in real
            time, if an item sells out right after your order, our team will contact you immediately to offer an
            alternative or a full refund.
          </p>
        </section>

        <section>
          <h2 className="font-serif text-2xl font-semibold text-brand-700">3. Orders &amp; Payments</h2>
          <p className="mt-2">
            Please provide an accurate phone number and delivery address so our rider can reach you smoothly. For bKash
            and Nagad orders, orders are confirmed once our team verifies the Transaction ID or payment screenshot.
          </p>
        </section>

        <section>
          <h2 className="font-serif text-2xl font-semibold text-brand-700">4. Cancellations &amp; Returns</h2>
          <p className="mt-2">
            You can request to cancel an order before it is shipped by contacting our support team. After delivery, all
            exchanges and returns follow our{" "}
            <Link href="/returns" className="font-semibold text-brand-700 underline">
              7-Day Return &amp; Exchange Policy
            </Link>
            .
          </p>
        </section>

        <section>
          <h2 className="font-serif text-2xl font-semibold text-brand-700">5. Brand Content</h2>
          <p className="mt-2">
            All logos, product photos, and designs displayed on this website belong to Mahera Fashion and may not be
            copied or reused for commercial purposes without permission.
          </p>
        </section>
      </div>
    </div>
  );
}
