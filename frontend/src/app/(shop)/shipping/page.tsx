import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { fetchSiteSettingsSafe } from "@/services/settings.service";
import { formatPrice } from "@/lib/format";
import { BuildingIcon, GiftIcon, TruckIcon } from "@/components/ui/Icons";

import { env } from "@/lib/env";

export const metadata: Metadata = {
  title: "Shipping Policy",
  description: "Delivery charges, delivery time, and shipping details across Bangladesh.",
  alternates: { canonical: "/shipping" },
  openGraph: {
    type: "website",
    siteName: "Mahera Fashion",
    url: `${env.siteUrl}/shipping`,
    title: "Shipping Policy | Mahera Fashion",
    description: "Fast home delivery inside Dhaka and across all 64 districts of Bangladesh.",
    images: [{ url: `${env.siteUrl}/og-image.jpg`, width: 1200, height: 630, alt: "Mahera Fashion Shipping Policy" }],
  },
};

async function ShippingContent() {
  const { shipping } = await fetchSiteSettingsSafe();

  return (
    <div className="mx-auto max-w-4xl space-y-8 px-4 py-10 sm:px-6 sm:py-14">
      <div className="text-center">
        <p className="text-xs font-semibold uppercase tracking-[0.25em] text-gold-600">Delivery Info</p>
        <h1 className="mt-1 font-serif text-4xl font-semibold text-brand-700 sm:text-5xl">Shipping Policy</h1>
        <p className="mx-auto mt-2 max-w-lg text-sm text-foreground/70">
          Fast, safe doorstep delivery all over Bangladesh — inside Dhaka and across all 64 districts.
        </p>
      </div>

      {/* Live Rate Cards */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="glass-card flex flex-col items-center rounded-3xl p-6 text-center">
          <span className="glass-pill grid h-12 w-12 place-items-center rounded-2xl text-brand-600">
            <BuildingIcon width={22} height={22} />
          </span>
          <p className="mt-3 text-xs font-semibold uppercase tracking-wider text-gold-600">Inside Dhaka</p>
          <p className="mt-1 font-serif text-3xl font-semibold text-brand-700">{formatPrice(shipping.insideDhaka)}</p>
          <p className="mt-1 text-xs text-foreground/65">1 – 2 business days</p>
        </div>

        <div className="glass-card flex flex-col items-center rounded-3xl p-6 text-center">
          <span className="glass-pill grid h-12 w-12 place-items-center rounded-2xl text-brand-600">
            <TruckIcon width={22} height={22} />
          </span>
          <p className="mt-3 text-xs font-semibold uppercase tracking-wider text-gold-600">Outside Dhaka</p>
          <p className="mt-1 font-serif text-3xl font-semibold text-brand-700">{formatPrice(shipping.outsideDhaka)}</p>
          <p className="mt-1 text-xs text-foreground/65">3 – 5 business days</p>
        </div>

        <div className="glass-card flex flex-col items-center rounded-3xl p-6 text-center">
          <span className="glass-pill grid h-12 w-12 place-items-center rounded-2xl text-brand-600">
            <GiftIcon width={22} height={22} />
          </span>
          <p className="mt-3 text-xs font-semibold uppercase tracking-wider text-gold-600">Free Shipping</p>
          <p className="mt-1 font-serif text-3xl font-semibold text-brand-700">
            {shipping.freeShippingThreshold > 0 ? `${formatPrice(shipping.freeShippingThreshold)}+` : "Special Offers"}
          </p>
          <p className="mt-1 text-xs text-foreground/65">Automatically applied at checkout</p>
        </div>
      </div>

      {/* Policy Details */}
      <div className="glass-surface space-y-6 rounded-3xl p-6 text-sm leading-relaxed text-foreground/80 sm:p-9">
        <section>
          <h2 className="font-serif text-2xl font-semibold text-brand-700">1. Order Confirmation &amp; Dispatch</h2>
          <p className="mt-2">
            Once you place an order, you receive an instant confirmation email with your Order Number. Orders placed
            before 4:00 PM are usually packed and handed over to our courier partner on the same working day.
          </p>
        </section>

        <section>
          <h2 className="font-serif text-2xl font-semibold text-brand-700">2. Payment Methods</h2>
          <p className="mt-2">
            We offer <b>Cash on Delivery (COD)</b> across Bangladesh so you can pay when you receive your parcel. You
            can also pay in advance via <b>bKash</b> or <b>Nagad</b> and share your Transaction ID or screenshot during
            checkout.
          </p>
        </section>

        <section>
          <h2 className="font-serif text-2xl font-semibold text-brand-700">3. Checking Your Parcel</h2>
          <p className="mt-2">
            Please check your parcel in front of the delivery rider whenever possible. If the outer package is damaged
            or you received the wrong item, contact us right away and we will resolve it quickly.
          </p>
        </section>

        <section>
          <h2 className="font-serif text-2xl font-semibold text-brand-700">4. Live Order Tracking</h2>
          <p className="mt-2">
            You can check your parcel status anytime using your Order Number and Phone Number on our{" "}
            <Link href="/track-order" className="font-semibold text-brand-700 underline">
              Order Tracking page
            </Link>
            .
          </p>
        </section>
      </div>
    </div>
  );
}

export default function ShippingPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
          <div className="glass-surface h-80 animate-pulse rounded-3xl" />
        </div>
      }
    >
      <ShippingContent />
    </Suspense>
  );
}
