import type { Metadata } from "next";
import Link from "next/link";

import { env } from "@/lib/env";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "How Mahera Fashion collects, uses, and protects your personal information.",
  alternates: { canonical: "/privacy" },
  openGraph: {
    type: "website",
    siteName: "Mahera Fashion",
    url: `${env.siteUrl}/privacy`,
    title: "Privacy Policy | Mahera Fashion",
    description: "How Mahera Fashion collects, uses, and protects your personal information.",
    images: [{ url: `${env.siteUrl}/og-image.jpg`, width: 1200, height: 630, alt: "Mahera Fashion Privacy Policy" }],
  },
};

export default function PrivacyPage() {
  return (
    <div className="mx-auto max-w-4xl space-y-8 px-4 py-10 sm:px-6 sm:py-14">
      <div className="text-center">
        <p className="text-xs font-semibold uppercase tracking-[0.25em] text-gold-600">Your Privacy Matters</p>
        <h1 className="mt-1 font-serif text-4xl font-semibold text-brand-700 sm:text-5xl">Privacy Policy</h1>
        <p className="mt-2 text-xs text-foreground/60">Last updated: December 2026</p>
      </div>

      <div className="glass-surface space-y-6 rounded-3xl p-6 text-sm leading-relaxed text-foreground/80 sm:p-9">
        <section>
          <h2 className="font-serif text-2xl font-semibold text-brand-700">1. Information We Collect</h2>
          <p className="mt-2">
            When you create an account or place an order on Mahera Fashion, we collect only the basic details needed to
            deliver your order: your name, email address, phone number, shipping address, and optional bKash/Nagad
            payment proof (Transaction ID or screenshot).
          </p>
        </section>

        <section>
          <h2 className="font-serif text-2xl font-semibold text-brand-700">2. How We Use Your Information</h2>
          <ul className="mt-2 list-disc space-y-1.5 pl-5">
            <li>To process, pack, and deliver your orders safely to your doorstep.</li>
            <li>To send order confirmation emails, OTP verification codes, and delivery updates.</li>
            <li>To verify bKash or Nagad payments and help with returns or customer support.</li>
          </ul>
        </section>

        <section>
          <h2 className="font-serif text-2xl font-semibold text-brand-700">3. Data Safety &amp; Sharing</h2>
          <p className="mt-2">
            We <b>never sell or rent</b> your personal information to third parties. Your phone number and delivery
            address are shared only with our trusted courier partners so they can deliver your parcel. Passwords are
            securely encrypted and never stored in plain text.
          </p>
        </section>

        <section>
          <h2 className="font-serif text-2xl font-semibold text-brand-700">4. Cookies &amp; Local Storage</h2>
          <p className="mt-2">
            We use secure cookies to keep you signed in and browser storage to remember your shopping cart and wishlist
            items so you do not lose them when you return.
          </p>
        </section>

        <section>
          <h2 className="font-serif text-2xl font-semibold text-brand-700">5. Questions About Your Data</h2>
          <p className="mt-2">
            If you want to update or remove your account data, please reach out through our{" "}
            <Link href="/contact" className="font-semibold text-brand-700 underline">
              Contact page
            </Link>
            .
          </p>
        </section>
      </div>
    </div>
  );
}
