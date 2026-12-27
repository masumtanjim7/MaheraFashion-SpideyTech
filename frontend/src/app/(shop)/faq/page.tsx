import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { fetchSiteSettingsSafe } from "@/services/settings.service";
import { formatPrice } from "@/lib/format";
import FaqAccordion from "@/components/shop/FaqAccordion";

import { env } from "@/lib/env";

export const metadata: Metadata = {
  title: "FAQ",
  description: "Frequently asked questions about ordering, delivery, payments, and returns at Mahera Fashion.",
  alternates: { canonical: "/faq" },
  openGraph: {
    type: "website",
    siteName: "Mahera Fashion",
    url: `${env.siteUrl}/faq`,
    title: "Frequently Asked Questions | Mahera Fashion",
    description: "Quick answers about ordering, delivery, bKash/Nagad payments, and returns at Mahera Fashion.",
    images: [{ url: `${env.siteUrl}/og-image.jpg`, width: 1200, height: 630, alt: "Mahera Fashion FAQ" }],
  },
};

async function FaqContent() {
  const { shipping } = await fetchSiteSettingsSafe();

  const items = [
    {
      q: "How do I place an order on Mahera Fashion?",
      a: "Simply choose your favorite outfit, pick your size and color, click 'Add to Cart' or 'Buy Now', fill in your shipping address, and confirm your order. An account is automatically created for you so you can easily check your order history anytime.",
    },
    {
      q: "What are the delivery charges and delivery times?",
      a: `Inside Dhaka delivery is ${formatPrice(shipping.insideDhaka)} (1–2 business days) and outside Dhaka delivery is ${formatPrice(
        shipping.outsideDhaka
      )} (3–5 business days). Orders of ${formatPrice(shipping.freeShippingThreshold)} or more get FREE delivery!`,
    },
    {
      q: "Which payment methods do you accept?",
      a: "We accept Cash on Delivery (COD) all over Bangladesh, as well as bKash and Nagad. If you pay via bKash or Nagad, just enter your Transaction ID or upload your payment screenshot at checkout.",
    },
    {
      q: "How can I track my order?",
      a: "Visit our Order Track page and enter your Order Number (sent to your email) along with your phone number. You will see the live status from Order Placed to Delivered.",
    },
    {
      q: "Can I exchange a product if the size doesn't fit?",
      a: "Yes! We offer an easy 7-day exchange policy as long as the item is unused, unwashed, and in its original packaging. Just reach out via our Contact page or WhatsApp.",
    },
    {
      q: "Are the product colors accurate to the photos?",
      a: "We photograph our outfits in natural lighting so colors stay as true as possible. Slight variations may occur depending on your phone or computer screen brightness.",
    },
    {
      q: "What if I forgot my account password?",
      a: "Go to the Sign In page and click 'Forgot password?'. We will send a 6-digit OTP to your email so you can safely set a new password in seconds.",
    },
  ];

  return (
    <div className="mx-auto max-w-3xl space-y-8 px-4 py-10 sm:px-6 sm:py-14">
      <div className="text-center">
        <p className="text-xs font-semibold uppercase tracking-[0.25em] text-gold-600">Help Center</p>
        <h1 className="mt-1 font-serif text-4xl font-semibold text-brand-700 sm:text-5xl">
          Frequently Asked Questions
        </h1>
        <p className="mx-auto mt-2 max-w-lg text-sm text-foreground/70">
          Quick, clear answers to the most common questions about shopping with Mahera Fashion.
        </p>
      </div>

      <FaqAccordion items={items} />

      <div className="glass-surface rounded-3xl p-6 text-center">
        <p className="font-serif text-2xl font-semibold text-brand-700">Still have a question?</p>
        <p className="mt-1 text-xs text-foreground/65">Our team is happy to help you anytime.</p>
        <Link
          href="/contact"
          className="mt-4 inline-block rounded-full bg-brand-700 px-7 py-2.5 text-sm font-semibold text-white hover:bg-brand-600"
        >
          Contact Us
        </Link>
      </div>
    </div>
  );
}

export default function FaqPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
          <div className="glass-surface h-80 animate-pulse rounded-3xl" />
        </div>
      }
    >
      <FaqContent />
    </Suspense>
  );
}
