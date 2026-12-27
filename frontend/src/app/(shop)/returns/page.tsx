import type { Metadata } from "next";
import Link from "next/link";

import { env } from "@/lib/env";

export const metadata: Metadata = {
  title: "Return & Exchange",
  description: "Simple 7-day return and exchange policy at Mahera Fashion.",
  alternates: { canonical: "/returns" },
  openGraph: {
    type: "website",
    siteName: "Mahera Fashion",
    url: `${env.siteUrl}/returns`,
    title: "Return & Exchange Policy | Mahera Fashion",
    description: "Hassle-free 7-day return and exchange policy at Mahera Fashion.",
    images: [{ url: `${env.siteUrl}/og-image.jpg`, width: 1200, height: 630, alt: "Mahera Fashion Return Policy" }],
  },
};

export default function ReturnsPage() {
  return (
    <div className="mx-auto max-w-4xl space-y-8 px-4 py-10 sm:px-6 sm:py-14">
      <div className="text-center">
        <p className="text-xs font-semibold uppercase tracking-[0.25em] text-gold-600">Shop with Confidence</p>
        <h1 className="mt-1 font-serif text-4xl font-semibold text-brand-700 sm:text-5xl">Return &amp; Exchange Policy</h1>
        <p className="mx-auto mt-2 max-w-lg text-sm text-foreground/70">
          Your satisfaction comes first. If something is not right, we offer an easy 7-day exchange and return process.
        </p>
      </div>

      {/* 3 Easy Steps */}
      <div className="grid gap-4 sm:grid-cols-3">
        {[
          { step: "Step 1", title: "Contact Us Within 7 Days", text: "Message us on WhatsApp, phone, or email with your Order Number." },
          { step: "Step 2", title: "Quick Verification", text: "Share a quick photo of the item so our team can approve the exchange." },
          { step: "Step 3", title: "Easy Swap or Refund", text: "Send the item back via courier and get your new size, product, or refund." },
        ].map((s) => (
          <div key={s.step} className="glass-card rounded-3xl p-6">
            <span className="glass-pill inline-block rounded-full px-3 py-1 text-[11px] font-bold text-gold-600">
              {s.step}
            </span>
            <h2 className="mt-3 font-serif text-xl font-semibold text-brand-700">{s.title}</h2>
            <p className="mt-1.5 text-xs leading-relaxed text-foreground/70">{s.text}</p>
          </div>
        ))}
      </div>

      {/* Rules */}
      <div className="glass-surface space-y-6 rounded-3xl p-6 text-sm leading-relaxed text-foreground/80 sm:p-9">
        <section>
          <h2 className="font-serif text-2xl font-semibold text-brand-700">When You Can Return or Exchange</h2>
          <ul className="mt-2 list-disc space-y-1.5 pl-5">
            <li>You received a damaged, defective, or wrong product.</li>
            <li>The size does not fit and you want to exchange it for another size.</li>
            <li>The request is made within <b>7 days</b> of receiving the delivery.</li>
          </ul>
        </section>

        <section>
          <h2 className="font-serif text-2xl font-semibold text-brand-700">Conditions for Exchange</h2>
          <ul className="mt-2 list-disc space-y-1.5 pl-5">
            <li>The item must be unused, unwashed, and in its original packaging with tags attached.</li>
            <li>No perfume, makeup stains, or alterations on the garment.</li>
            <li>For hygiene reasons, hijabs and jewellery can only be returned if damaged or wrong upon delivery.</li>
          </ul>
        </section>

        <section>
          <h2 className="font-serif text-2xl font-semibold text-brand-700">Delivery Charge for Returns</h2>
          <p className="mt-2">
            If the mistake is from our side (damaged or wrong item), <b>Mahera Fashion covers 100% of the return delivery cost</b>.
            For size or personal preference exchanges, only the standard courier delivery charge applies.
          </p>
        </section>

        <div className="flex flex-wrap gap-3 border-t border-brand-100 pt-5">
          <Link
            href="/contact"
            className="rounded-full bg-brand-700 px-7 py-2.5 text-sm font-semibold text-white hover:bg-brand-600"
          >
            Request an Exchange
          </Link>
          <Link
            href="/track-order"
            className="glass-pill rounded-full px-7 py-2.5 text-sm font-semibold text-brand-700 hover:bg-white"
          >
            Track Your Order
          </Link>
        </div>
      </div>
    </div>
  );
}
